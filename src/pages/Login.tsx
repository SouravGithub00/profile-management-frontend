// src/pages/Login.tsx
import {useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api } from "@/api/axios";
import { useAuth } from "@/contexts/AuthContext";
import { toast, Toaster } from "sonner";
import { useState } from "react";

const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: z.string().min(5, "Password must be at least 5 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const navigate = useNavigate();
  const {login} = useAuth();
  const [isLoginProcessing, setIsLoginProcessing] = useState(false);
  const [isRegisterProcessing, setIsRegisterProcessing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      setIsLoginProcessing(true);
      const res = await api.post("/auth/login", values);
      const token = res.data?.token;
      if (!token) throw new Error("No token returned from server");
      await login(token);
      setIsLoginProcessing(false);
      navigate("/profile");
    } catch (err: any) {
      setIsLoginProcessing(false);
      const message =
        err?.response?.data?.message || err?.message || "Login failed";
      toast.error(message);
    }
  };

  const onRegister = handleSubmit(async (values: LoginFormValues) => {
    try {
      setIsRegisterProcessing(true);
      const res = await api.post("/auth/register", values);
      const token = res.data?.token;
      if (token) {
        await login(token);
        navigate("/profile");
        return;
      }
      setIsRegisterProcessing(false);
      toast.success(res.data?.message || "Registered successfully. Please login.");
      navigate("/login");
    } catch (err: any) {
      setIsRegisterProcessing(false);
      const message = err?.response?.data?.message || err?.message || "Registration failed";
      toast.error(message);
    }
  });

  return (
    <div className="flex min-h-screen">
      {/* Left side */}
      <div className="hidden md:flex md:w-1/2 relative bg-gradient-to-r from-gray-800 to-gray-900">
  <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519681393784-d120267933ba')] bg-cover bg-center opacity-20"></div>
  <div className="relative z-10 flex flex-col justify-center items-start p-12 text-gray-100">
    <h1 className="text-4xl font-extrabold text-white mb-4">
      User Profile Manager
    </h1>
    <p className="text-lg text-gray-300 mb-2">developed by</p>
    <p className="text-3xl font-semibold text-white">Sourav Pusti</p>
    <p className="mt-2 text-base text-gray-300 font-medium">
      Senior Full Stack Developer
    </p>
    <p className="mt-6 text-sm leading-relaxed text-gray-200 max-w-md">
      Experienced in building full-stack web applications using 
      <span className="font-semibold text-white"> React</span>, 
      <span className="font-semibold text-white"> Next.js</span>, and 
      <span className="font-semibold text-white"> Node.js</span>, 
      with over <span className="font-semibold text-white">6 years</span> of 
      hands-on development experience. Skilled in integrating 
      <span className="font-semibold text-white"> AI-driven features</span> 
      and <span className="font-semibold text-white"> agentic workflows </span> 
      into modern applications to enhance interactivity, automation, and 
      user engagement.
    </p>
  </div>
</div>


      {/* Right side with form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 w-full text-center">Login or Sign Up</h2>
          <p className="text-gray-600 mb-8">
            Manage users, profiles and access with a clean, simple interface built
            for speed and clarity.
          </p>

          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <Input
                type="email"
                placeholder="Enter your email"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <Input
                type="password"
                placeholder="Enter your password"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-4">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full"
              >
                {isSubmitting && isLoginProcessing ? "Logging in..." : "Login"}
              </Button>

              <Button
                type="button"
                disabled={isSubmitting}
                variant='secondary'
                className="w-full"
                onClick={() => onRegister()}
              >
                {isSubmitting && isRegisterProcessing
                  ? "Signing up..."
                  : "Sign Up"}
              </Button>
            </div>

          </form>
        </div>
      </div>
      <Toaster />

  );
    </div>
  );
}
