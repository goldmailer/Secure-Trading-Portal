import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useSaveCard } from "@workspace/api-client-react";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { TrendingUp, CreditCard, Wifi } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  cardNumber: z.string().min(13, "Invalid card number").max(19),
  cardExpiry: z.string().regex(/^\d{2}\/\d{2}$/, "Format: MM/YY"),
  cardCvv: z.string().min(3, "CVV required").max(4),
  cardName: z.string().min(2, "Cardholder name required"),
  cardPhone: z.string().min(6, "Phone required"),
  cardBillingAddress: z.string().min(5, "Billing address required"),
});

type FormData = z.infer<typeof schema>;

function formatCardNumber(val: string) {
  return val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(val: string) {
  const digits = val.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

export default function OnboardingCard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const saveCard = useSaveCard();
  const queryClient = useQueryClient();
  const [preview, setPreview] = useState({
    number: "", name: "", expiry: "", cvv: "",
  });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { cardNumber: "", cardExpiry: "", cardCvv: "", cardName: "", cardPhone: "", cardBillingAddress: "" },
  });

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      await saveCard.mutateAsync({ data });
      queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      toast({ title: "$200 bonus credited!", description: "Welcome to Express Broker. Your balance has been updated." });
      setLocation("/dashboard");
    } catch (err: any) {
      toast({ title: "Failed to save card", description: err?.data?.error || "Please try again", variant: "destructive" });
    }
  });

  const cardNum = form.watch("cardNumber");
  const cardName = form.watch("cardName");
  const cardExpiry = form.watch("cardExpiry");

  const displayNum = cardNum
    ? cardNum.replace(/\D/g, "").padEnd(16, "•").replace(/(.{4})/g, "$1 ").trim()
    : "•••• •••• •••• ••••";

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-black text-lg uppercase tracking-widest">Express Broker</span>
          </div>
          {/* Step indicator */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="flex items-center gap-1.5">
              <div className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-xs font-bold">✓</div>
              <span className="text-xs text-muted-foreground">Profile</span>
            </div>
            <div className="w-12 h-px bg-border" />
            <div className="flex items-center gap-1.5">
              <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">2</div>
              <span className="text-xs font-medium text-foreground">Card & Bonus</span>
            </div>
          </div>
          <h1 className="text-3xl font-black tracking-tight mb-2">Add your card</h1>
          <p className="text-muted-foreground">Enter your card details to claim your <span className="font-bold text-secondary">$200 bonus</span></p>
        </div>

        {/* Card Preview */}
        <div className="relative h-48 rounded-2xl mb-8 overflow-hidden select-none"
          style={{ background: "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--primary)/0.7) 100%)" }}>
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white translate-x-1/3 -translate-y-1/3" />
            <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white -translate-x-1/3 translate-y-1/3" />
          </div>
          <div className="relative p-6 h-full flex flex-col justify-between text-primary-foreground">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs opacity-70 uppercase tracking-widest mb-0.5">Express Broker</p>
              </div>
              <Wifi className="w-6 h-6 rotate-90 opacity-80" />
            </div>
            <div>
              <p className="text-xl font-mono tracking-widest font-bold mb-3">{displayNum}</p>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs opacity-60 mb-0.5">Card Holder</p>
                  <p className="font-semibold text-sm uppercase tracking-wide">{cardName || "YOUR NAME"}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs opacity-60 mb-0.5">Expires</p>
                  <p className="font-semibold text-sm">{cardExpiry || "MM/YY"}</p>
                </div>
                <CreditCard className="w-10 h-6 opacity-80" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-2xl p-8 shadow-lg">
          <Form {...form}>
            <form onSubmit={onSubmit} className="space-y-4">
              <FormField
                control={form.control}
                name="cardNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Card number</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="1234 5678 9012 3456"
                        data-testid="input-card-number"
                        {...field}
                        onChange={e => field.onChange(formatCardNumber(e.target.value))}
                        maxLength={19}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="cardExpiry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expiry date</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="MM/YY"
                          data-testid="input-card-expiry"
                          {...field}
                          onChange={e => field.onChange(formatExpiry(e.target.value))}
                          maxLength={5}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cardCvv"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CVV / CVC</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="123"
                          type="password"
                          data-testid="input-card-cvv"
                          {...field}
                          onChange={e => field.onChange(e.target.value.replace(/\D/g, "").slice(0, 4))}
                          maxLength={4}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="cardName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cardholder name</FormLabel>
                    <FormControl>
                      <Input placeholder="Name on card" data-testid="input-card-name" {...field} onChange={e => field.onChange(e.target.value.toUpperCase())} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cardPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone number</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="+1 555 000 0000" data-testid="input-card-phone" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cardBillingAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Billing address</FormLabel>
                    <FormControl>
                      <Input placeholder="123 Main St, City, Country" data-testid="input-billing-address" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="bg-secondary/10 border border-secondary/20 rounded-lg px-4 py-3 text-sm text-secondary font-medium flex items-center gap-2">
                <span>🎁</span>
                <span>$200 welcome bonus will be credited instantly on submission</span>
              </div>

              <Button type="submit" className="w-full h-11 font-semibold" disabled={saveCard.isPending} data-testid="button-claim-bonus">
                {saveCard.isPending ? "Processing..." : "Claim $200 Bonus & Continue"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
