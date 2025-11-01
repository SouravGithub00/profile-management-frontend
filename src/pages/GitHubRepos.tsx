import { useEffect, useState } from "react";
import axios from "axios";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/contexts/AuthContext";
import { Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
 } from "@/components/ui/pagination";
import { toast } from "sonner";

interface GithubUser {
  public_repos: number;
  [key: string]: any;
}

interface GithubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  [key: string]: any;
}

interface CacheItem<T> {
  data: T;
  timestamp: number;
}

const cache: {
  [key: string]: CacheItem<any>;
} = {};

const CACHE_DURATION = 10000; // 10 seconds in milliseconds

const getCachedData = <T,>(key: string): T | null => {
  const item = cache[key];
  if (!item) return null;

  const now = Date.now();
  if (now - item.timestamp > CACHE_DURATION) {
    delete cache[key];
    return null;
  }

  return item.data;
};

const setCachedData = <T,>(key: string, data: T): void => {
  cache[key] = {
    data,
    timestamp: Date.now(),
  };
}

export default function GitHubRepos() {
  const { user } = useAuth();
  const [username, setUsername] = useState("");
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRepos, setTotalRepos] = useState(0);
  const itemsPerPage = 5;



  useEffect(() => {
    if (user?.githubId) {
      setUsername(user.githubId);
    }
  }, [user]);

  useEffect(() => {
    if (username) {
      fetchRepos();
    }
  }, [currentPage]);

  const fetchRepos = async () => {
    if (!username) return;
    setLoading(true);
    try {
      // Check cache for user info
      const userCacheKey = `user-${username}`;
      let userInfo = getCachedData<GithubUser>(userCacheKey);
      
      if (!userInfo) {
        const userResponse = await axios.get<GithubUser>(`https://api.github.com/users/${username}`);
        userInfo = userResponse.data;
        setCachedData(userCacheKey, userInfo);
      }
      
      setTotalRepos(userInfo.public_repos);

      // Check cache for repositories
      const repoCacheKey = `repos-${username}-${currentPage}-${itemsPerPage}`;
      let repoData = getCachedData<GithubRepo[]>(repoCacheKey);

      if (!repoData) {
        const repoResponse = await axios.get<GithubRepo[]>(
          `https://api.github.com/users/${username}/repos?per_page=${itemsPerPage}&page=${currentPage}`
        );
        repoData = repoResponse.data;
        setCachedData(repoCacheKey, repoData);
      }

      setRepos(repoData || []);
    } catch (error) {
      toast.error("User not found");
      setRepos([]);
      setTotalRepos(0);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">GitHub Repositories</h2>
      <div className="flex gap-2">
        <Input
          placeholder={user ? "Enter your GitHub username" : "Enter a GitHub username to search"}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <Button onClick={fetchRepos}>
          {loading ? <Spinner className="h-4 w-4" /> : "Fetch"}
        </Button>
      </div>

      {/* Table Headers */}
      <div className="mt-4">
        {
          repos.length >0 &&
          (
            <div className="grid grid-cols-3 gap-4 font-semibold border-b pb-2">
              <div>Name</div>
              <div>Created at</div>
              <div>Language</div>
            </div>
          )
        }
       
        {/* Table Rows */}
        {repos.map((repo) => (
          <div key={repo.id} className="grid grid-cols-3 gap-4 items-center border-b py-2">
            <div>
              <a href={repo.html_url} target="_blank" rel="noreferrer" className="font-medium text-blue-600">
                {repo.name}
              </a>
              <p className="text-sm text-gray-600">{repo.description}</p>
            </div>
            <div>{repo.created_at ? new Date(repo.created_at).toLocaleDateString('en-US', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              daySuffix: (day: number) => {
                if (day > 3 && day < 21) return 'th';
                switch (day % 10) {
                  case 1: return 'st';
                  case 2: return 'nd';
                  case 3: return 'rd';
                  default: return 'th';
                }
              }} as any) : "-"}</div>
            <div>{repo.language || "Javascript"}</div>
          </div>
        ))}
      </div>

      {totalRepos > 0 && (
        <Pagination className="mt-4">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
              />
            </PaginationItem>
            {Array.from({ length: Math.ceil(totalRepos / itemsPerPage) }).map((_, index) => (
              <PaginationItem key={index}>
                <PaginationLink
                  onClick={() => setCurrentPage(index + 1)}
                  isActive={currentPage === index + 1}
                >
                  {index + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                onClick={() => setCurrentPage(prev => Math.min(Math.ceil(totalRepos / itemsPerPage), prev + 1))}
                className={currentPage === Math.ceil(totalRepos / itemsPerPage) ? 'pointer-events-none opacity-50' : ''}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}