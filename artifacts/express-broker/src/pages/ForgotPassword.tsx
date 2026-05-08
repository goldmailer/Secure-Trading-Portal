import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForgotPassword } from "@workspace/api-client-react";
import { TrendingUp, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const schema = z.object({ email: z.string().email("Invalid email") });
type FormData = z.infer<typeof schema>;

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { toast } = useToast();
  const forgot = useForgotPassword();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      await forgot.mutateAsync({ data });
      setSent(true);
    } catch {
      toast({ title: "Something went wrong", variant: "destructive" });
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
          <h1 className="text-3xl font-black tracking-tight mb-2">Reset password</h1>
          <p className="text-muted-foreground">We'll send you a reset link</p>
        </div>

        <div className="bg-card border border-card-border rounded-2xl p-8 shadow-lg">
          {sent ? (
            <div className="text-center py-4">
              <CheckCircle className="w-14 h-14 text-secondary mx-auto mb-4" />
              <h2 className="text-xl font-bold mb-2">Check your inbox</h2>
              <p className="text-muted-foreground text-sm">
                If that email is registered, you'll receive a reset link shortly. Check your spam folder if it doesn't arrive.
              </p>
              <Link href="/login">
                <Button variant="outline" className="mt-6 w-full">Back to Sign In</Button>
              </Link>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={onSubmit} className="space-y-5">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="you@example.com" data-testid="input-email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full h-11 font-semibold" disabled={forgot.isPending} data-testid="button-send-reset">
                  {forgot.isPending ? "Sending..." : "Send Reset Link"}
                </Button>
                <Link href="/login">
                  <Button variant="ghost" className="w-full">Back to Sign In</Button>
                </Link>
              </form>
            </Form>
          )}
        </div>
      </div>
    </div>
  );
}
