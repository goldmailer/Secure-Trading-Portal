import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useUpdateProfile } from "@workspace/api-client-react";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { TrendingUp, User, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { COUNTRIES, COUNTRY_CURRENCIES } from "@/lib/api";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  country: z.string().min(1, "Country is required"),
  phone: z.string().min(6, "Phone number is required"),
});

type FormData = z.infer<typeof schema>;

export default function OnboardingProfile() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const updateProfile = useUpdateProfile();
  const queryClient = useQueryClient();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", dateOfBirth: "", country: "", phone: "" },
  });

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      const currency = COUNTRY_CURRENCIES[data.country] ?? "USD";
      await updateProfile.mutateAsync({ data: { ...data, currency, onboardingStep: 1 } as any });
      queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      setLocation("/onboarding/card");
    } catch (err: any) {
      toast({ title: "Failed to save profile", description: err?.data?.error || "Please try again", variant: "destructive" });
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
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
              <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">1</div>
              <span className="text-xs font-medium text-foreground">Profile</span>
            </div>
            <div className="w-12 h-px bg-border" />
            <div className="flex items-center gap-1.5">
              <div className="w-8 h-8 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-xs font-bold">2</div>
              <span className="text-xs text-muted-foreground">Card & Bonus</span>
            </div>
          </div>
          <h1 className="text-3xl font-black tracking-tight mb-2">Complete your profile</h1>
          <p className="text-muted-foreground">Set up your account details to continue</p>
        </div>

        <div className="bg-card border border-card-border rounded-2xl p-8 shadow-lg">
          <Form {...form}>
            <form onSubmit={onSubmit} className="space-y-5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Smith" data-testid="input-name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dateOfBirth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date of birth</FormLabel>
                    <FormControl>
                      <Input type="date" data-testid="input-dob" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-country">
                          <SelectValue placeholder="Select your country" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="max-h-64">
                        {COUNTRIES.map(c => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone number</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="+1 555 000 0000" data-testid="input-phone" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full h-11 font-semibold gap-2"
                disabled={updateProfile.isPending}
                data-testid="button-next"
              >
                {updateProfile.isPending ? "Saving..." : "Next — Add Card"}
                <ChevronRight className="w-4 h-4" />
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
