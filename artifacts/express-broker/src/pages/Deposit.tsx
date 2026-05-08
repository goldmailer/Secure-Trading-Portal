import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCreateDeposit } from "@workspace/api-client-react";
import { getGetMyTransactionsQueryKey, getGetDailyEarningsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Bitcoin, Copy, CheckCircle, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { BTC_ADDRESS, BTC_EARNING_RATES, formatCurrency } from "@/lib/api";

const schema = z.object({
  amount: z.coerce.number().min(50, "Minimum deposit is 50"),
  transactionId: z.string().min(10, "Enter your Bitcoin transaction ID"),
});

type FormData = z.infer<typeof schema>;

export default function Deposit() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const createDeposit = useCreateDeposit();
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const currency = user?.currency ?? "USD";

  const copyAddress = async () => {
    await navigator.clipboard.writeText(BTC_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Address copied!", description: "Bitcoin address copied to clipboard." });
  };

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { amount: 0, transactionId: "" },
  });

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      await createDeposit.mutateAsync({ data: { ...data, currency } });
      queryClient.invalidateQueries({ queryKey: getGetMyTransactionsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetDailyEarningsQueryKey() });
      setSubmitted(true);
    } catch (err: any) {
      toast({ title: "Deposit failed", description: err?.data?.error || "Please try again", variant: "destructive" });
    }
  });

  if (submitted) {
    return (
      <Layout>
        <div className="p-6 max-w-lg mx-auto pt-16 text-center">
          <CheckCircle className="w-16 h-16 text-secondary mx-auto mb-4" />
          <h2 className="text-2xl font-black mb-2">Deposit Submitted!</h2>
          <p className="text-muted-foreground mb-8">Your deposit is under review. It will be approved by our team shortly and credited to your account.</p>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => setLocation("/transactions")} variant="outline">View Transactions</Button>
            <Button onClick={() => { setSubmitted(false); form.reset(); }}>Make Another Deposit</Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-black text-foreground">Deposit Funds</h1>
          <p className="text-muted-foreground text-sm mt-1">Send Bitcoin to your account and start earning daily</p>
        </div>

        {/* BTC Address */}
        <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Bitcoin className="w-5 h-5 text-amber-500" />
            <h2 className="font-bold">Your Bitcoin Deposit Address</h2>
          </div>
          <div className="bg-muted rounded-xl p-4 font-mono text-sm break-all text-foreground mb-4" data-testid="text-btc-address">
            {BTC_ADDRESS}
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 gap-2"
              onClick={copyAddress}
              data-testid="button-copy-address"
            >
              {copied ? <CheckCircle className="w-4 h-4 text-secondary" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copied!" : "Copy Address"}
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => window.open("https://paybis.com", "_blank")}
              data-testid="button-buy-bitcoin"
            >
              <ExternalLink className="w-4 h-4" />
              Buy Bitcoin
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            Only send Bitcoin (BTC) to this address. Sending any other cryptocurrency may result in permanent loss.
          </p>
        </div>

        {/* Earning rates */}
        <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
          <h2 className="font-bold mb-4">Daily BTC Earning Rates</h2>
          <div className="space-y-2">
            {BTC_EARNING_RATES.map(({ min, btc }) => (
              <div key={min} className="flex justify-between items-center text-sm py-2 border-b border-border last:border-0">
                <span className="text-muted-foreground">Deposit {formatCurrency(min, "USD")}+</span>
                <span className="font-bold text-secondary">+{btc} BTC/day</span>
              </div>
            ))}
          </div>
        </div>

        {/* Submit form */}
        <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
          <h2 className="font-bold mb-4">Submit Your Deposit</h2>
          <p className="text-sm text-muted-foreground mb-6">
            After sending Bitcoin, enter your transaction ID below for verification.
          </p>
          <Form {...form}>
            <form onSubmit={onSubmit} className="space-y-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deposit amount ({currency})</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Enter amount"
                        data-testid="input-deposit-amount"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="transactionId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bitcoin transaction ID</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. a1b2c3d4e5f6..."
                        data-testid="input-transaction-id"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full h-11 font-semibold"
                disabled={createDeposit.isPending}
                data-testid="button-submit-deposit"
              >
                {createDeposit.isPending ? "Submitting..." : "Submit Deposit"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </Layout>
  );
}
