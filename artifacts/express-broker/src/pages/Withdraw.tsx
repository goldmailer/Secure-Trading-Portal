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
import { CheckCircle, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/api";

const schema = z.object({
  amount: z.coerce.number().min(10, "Minimum withdrawal is 10"),
  paypalEmail: z.string().email("Valid PayPal email required"),
  paypalName: z.string().min(2, "Name required"),
});

type FormData = z.infer<typeof schema>;

export default function Withdraw() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const createWithdrawal = useCreateWithdrawal();
  const queryClient = useQueryClient();
  const [submitted, setSubmitted] = useState(false);

  const currency = user?.currency ?? "USD";

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { amount: 0, paypalEmail: "", paypalName: "" },
  });

  const onSubmit = form.handleSubmit(async (data) => {
    if (data.amount > (user?.balance ?? 0)) {
      toast({ title: "Insufficient balance", description: "Your withdrawal amount exceeds your balance.", variant: "destructive" });
      return;
    }
    try {
      await createWithdrawal.mutateAsync({ data: { ...data, currency } });
      queryClient.invalidateQueries({ queryKey: getGetMyTransactionsQueryKey() });
      setSubmitted(true);
    } catch (err: any) {
      toast({ title: "Withdrawal failed", description: err?.data?.error || "Please try again", variant: "destructive" });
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
      </div>
    </Layout>
  );
}
