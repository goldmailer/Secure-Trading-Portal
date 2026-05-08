import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCreateWithdrawal } from "@workspace/api-client-react";
import { getGetMyTransactionsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { CheckCircle, Info, Lock, CalendarClock, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/api";

const schema = z.object({
  amount: z.coerce.number().min(10, "Minimum withdrawal is 10"),
  paypalEmail: z.string().email("Valid PayPal email required"),
  paypalName: z.string().min(2, "Name required"),
});

type FormData = z.infer<typeof schema>;

function getWithdrawalWindowInfo(): { isOpen: boolean; daysLeft: number; nextDate: Date } {
  const now = new Date();
  const day = now.getDate();
  const nextDate = new Date(now);
  if (day > 28) {
    nextDate.setMonth(nextDate.getMonth() + 1);
  }
  nextDate.setDate(28);
  nextDate.setHours(0, 0, 0, 0);
  const daysLeft = day === 28 ? 0 : Math.ceil((nextDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return { isOpen: day === 28, daysLeft, nextDate };
}

export default function Withdraw() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const createWithdrawal = useCreateWithdrawal();
  const queryClient = useQueryClient();
  const [submitted, setSubmitted] = useState(false);

  const currency = user?.currency ?? "USD";
  const { isOpen, daysLeft, nextDate } = getWithdrawalWindowInfo();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { amount: 0, paypalEmail: "", paypalName: "" },
  });

  const onSubmit = form.handleSubmit(async (data) => {
    if (!isOpen) return;
    if (data.amount > (user?.balance ?? 0)) {
      toast({ title: "Insufficient balance", description: "Your withdrawal amount exceeds your balance.", variant: "destructive" });
      return;
    }
    try {
      await createWithdrawal.mutateAsync({ data: { ...data, currency } });
      queryClient.invalidateQueries({ queryKey: getGetMyTransactionsQueryKey() });
      setSubmitted(true);
    } catch (err: any) {
      const msg = err?.data?.error || err?.message || "Please try again";
      toast({ title: "Withdrawal failed", description: msg, variant: "destructive" });
    }
  });

  if (submitted) {
    return (
      <Layout>
        <div className="p-6 max-w-lg mx-auto pt-16 text-center">
          <CheckCircle className="w-16 h-16 text-secondary mx-auto mb-4" />
          <h2 className="text-2xl font-black mb-2">Withdrawal Requested!</h2>
          <p className="text-muted-foreground mb-8">Your withdrawal is pending approval. Funds will be sent to your PayPal account within 1-3 business days.</p>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => setLocation("/transactions")} variant="outline">View Transactions</Button>
            <Button onClick={() => { setSubmitted(false); form.reset(); }}>New Withdrawal</Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 max-w-xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-black text-foreground">Withdraw Funds</h1>
          <p className="text-muted-foreground text-sm mt-1">Request a withdrawal via PayPal</p>
        </div>

        {/* Balance */}
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-xl p-5">
          <p className="text-xs text-muted-foreground mb-1">Available Balance</p>
          <p className="text-3xl font-black text-foreground">{formatCurrency(user?.balance ?? 0, currency)}</p>
          <p className="text-xs text-muted-foreground mt-1">{currency}</p>
        </div>

        {/* Withdrawal Window Status */}
        {!isOpen ? (
          <div className="bg-amber-500/5 border border-amber-500/30 rounded-2xl p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7 text-amber-500" />
            </div>
            <div>
              <h2 className="text-lg font-black text-foreground">Withdrawal Window Closed</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Main balance withdrawals are only available on the <span className="font-bold text-foreground">28th of each month</span>.
              </p>
            </div>
            <div className="bg-amber-500/10 rounded-xl px-6 py-4 inline-block">
              <div className="flex items-center gap-2 justify-center text-amber-600 mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-xs font-medium uppercase tracking-wide">Next window opens in</span>
              </div>
              <p className="text-4xl font-black text-amber-500">{daysLeft}</p>
              <p className="text-sm text-amber-600/80 font-medium">day{daysLeft !== 1 ? "s" : ""}</p>
            </div>
            <div className="flex items-center gap-2 justify-center text-muted-foreground text-sm">
              <CalendarClock className="w-4 h-4" />
              <span>
                Opens on{" "}
                <span className="font-semibold text-foreground">
                  {nextDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
                </span>
              </span>
            </div>
            <div className="pt-2 border-t border-amber-500/20">
              <p className="text-xs text-muted-foreground">
                In the meantime, your weekly BTC profits are automatically paid every Saturday.
                You can also re-stake them in <span className="font-semibold text-foreground">Strad Earning</span> from the dashboard.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 bg-secondary/10 border border-secondary/20 rounded-xl px-4 py-3">
              <CheckCircle className="w-4 h-4 text-secondary shrink-0" />
              <p className="text-sm text-secondary font-semibold">Withdrawal window is open today (28th)!</p>
            </div>

            <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
              <Form {...form}>
                <form onSubmit={onSubmit} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="paypalEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>PayPal email address</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="your-paypal@email.com" data-testid="input-paypal-email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="paypalName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>PayPal account name</FormLabel>
                        <FormControl>
                          <Input placeholder="Full name on PayPal" data-testid="input-paypal-name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount ({currency})</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="Enter amount" data-testid="input-withdraw-amount" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex items-start gap-2 bg-muted/50 rounded-lg px-4 py-3 text-xs text-muted-foreground">
                    <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>Withdrawals are reviewed and processed within 1-3 business days. Minimum withdrawal is 10 {currency}.</span>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 font-semibold"
                    disabled={createWithdrawal.isPending}
                    data-testid="button-submit-withdrawal"
                  >
                    {createWithdrawal.isPending ? "Submitting..." : "Request Withdrawal"}
                  </Button>
                </form>
              </Form>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
