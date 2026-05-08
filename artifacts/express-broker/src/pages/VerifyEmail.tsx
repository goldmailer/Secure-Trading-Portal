import { useState, useRef } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useVerifyEmail } from "@workspace/api-client-react";
import { TrendingUp, Mail, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function VerifyEmail() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const email = params.get("email") || "";
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const { toast } = useToast();
  const verify = useVerifyEmail();

  const handleChange = (i: number, val: string) => {
    if (!/^\d*$/.test(val)) return;
    const newCode = [...code];
    newCode[i] = val.slice(-1);
    setCode(newCode);
    if (val && i < 5) inputs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setCode(pasted.split(""));
      inputs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = code.join("");
    if (fullCode.length !== 6) {
      toast({ title: "Enter all 6 digits", variant: "destructive" });
      return;
    }
    try {
      await verify.mutateAsync({ data: { email, code: fullCode } });
      toast({ title: "Email verified!", description: "Welcome to Express Broker." });
      setLocation("/onboarding/profile");
    } catch (err: any) {
      toast({ title: "Verification failed", description: err?.data?.error || "Invalid or expired code", variant: "destructive" });
    }
  };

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
        </div>

        <div className="bg-card border border-card-border rounded-2xl p-8 shadow-lg text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-5">
            <Mail className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-black mb-2">Check your email</h1>
          <p className="text-muted-foreground text-sm mb-2">
            We sent a 6-digit code to
          </p>
          <p className="font-semibold text-foreground mb-8 break-all">{email || "your email"}</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex gap-2 justify-center" onPaste={handlePaste}>
              {code.map((digit, i) => (
                <input
                  key={i}
                  ref={el => { inputs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleChange(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  data-testid={`input-code-${i}`}
                  className="w-11 h-14 text-center text-2xl font-bold border-2 border-input rounded-lg bg-background text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              ))}
            </div>

            <Button
              type="submit"
              className="w-full h-11 font-semibold"
              disabled={verify.isPending || code.join("").length !== 6}
              data-testid="button-verify"
            >
              {verify.isPending ? "Verifying..." : "Verify Email"}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground mt-6">
            Didn't receive it? Check your spam folder. The code expires in 20 minutes.
          </p>
        </div>
      </div>
    </div>
  );
}
