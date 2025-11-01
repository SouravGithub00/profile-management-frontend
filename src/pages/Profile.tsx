import { useEffect } from "react";
import { api } from "@/api/axios";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner"
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/contexts/AuthContext";

const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  githubId: z.string().optional()
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface UserProfile {
  id?: string;
  name: string;
  email: string;
  githubId?: string;
}

export default function Profile({user}: {user?: UserProfile}) {
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      email: "",
      githubId: ""
    }
  });

  const { verifyToken } = useAuth();

  const { register, handleSubmit, formState: { errors } } = form;

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name,
        email: user.email,
        githubId: user.githubId || ""
      });
    }
  }, [user, form]);

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      await api.put("/users/updateme", data);
      await verifyToken();
      toast.success("Profile updated successfully");
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || "Update failed";
      toast.error(message);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold mb-2">Edit Profile</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <Input
            placeholder="Name"
            {...register("name")}
          />
          {errors.name && (
            <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>
          )}
        </div>
        <div>
          <Input
            placeholder="Email"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
          )}
        </div>
        <div>
          <Input
            placeholder="GitHub ID (optional)"
            {...register("githubId")}
          />
          {errors.githubId && (
            <p className="text-sm text-red-500 mt-1">{errors.githubId.message}</p>
          )}
        </div>
        <Button type="submit">
          {form.formState.isSubmitting ? <Spinner className="h-4 w-4" /> : "Save Changes"}
        </Button>
      </form>
    </div>
  );
}
