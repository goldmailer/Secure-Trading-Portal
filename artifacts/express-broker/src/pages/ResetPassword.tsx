import { useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useResetPassword } from "@workspace/api-client-react";
import { TrendingUp, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  password: z.string().min(8, "Min 8 characters"),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: "Passwords don't match", path: ["confirmPassword"] });

type FormData = z.infer<typeof schema>;

export default function ResetPassword() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const token = new URLSearchParams(search).get("token") || "";
  const [done, setDone] = useState(false);
  const { toast } = useToast();
  const reset = useResetPassword();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      await reset.mutateAsync({ data: { token, password: data.password } });
      setDone(true);
    } catch (err: any) {
      toast({ title: "Reset failed", description: err?.data?.error || "Invalid or expired link", variant: "destructive" });
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/">
            <div className="inline-flex items-center gap-2 mb-6 cursor-pointer">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-black text-lg uppercase tracking-widest">Express Broker</span>
            </div>
          </Link>
          <h1 className="text-3xl font-black tracking-tight mb-2">New password</h1>
          <p className="text-muted-foreground">Choose a strong password</p>
        </div>

        <div className="bg-card border border-card-border rounded-2xl p-8 shadow-lg">
          {done ? (
            <div className="text-center py-4">
              <CheckCircle className="w-14 h-14 text-secondary mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2">Password updated!</h2>
              <p className="text-muted-foreground text-sm mb-6">You can now sign in with your new password.</p>
              <Link href="/login">
                <Button className="w-full">Sign In</Button>
              </Link>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={onSubmit} className="space-y-5">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Min 8 characters" data-testid="input-password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Repeat password" data-testid="input-confirm-password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full h-11 font-semibold" disabled={reset.isPending} data-testid="button-reset-password">
                  {reset.isPending ? "Updating..." : "Update Password"}
                </Button>
              </form>
            </Form>
          )}
        </div>
      </div>
    </div>
  );
}
