import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUpdateProfile, useUploadAvatar } from "@workspace/api-client-react";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Camera, Save, CreditCard } from "lucide-react";
import { COUNTRIES, COUNTRY_CURRENCIES } from "@/lib/api";

const LANGUAGES = [
  "English", "French", "German", "Spanish", "Portuguese", "Italian",
  "Dutch", "Polish", "Romanian", "Russian", "Ukrainian", "Greek",
  "Czech", "Slovak", "Hungarian", "Croatian", "Serbian", "Albanian",
  "Macedonian", "Bulgarian", "Estonian", "Latvian", "Lithuanian",
  "Danish", "Swedish", "Norwegian", "Finnish", "Icelandic",
  "Luxembourgish", "Maltese", "Slovenian", "Bosnian", "Montenegrin",
  "Catalan", "Irish", "Belarusian", "Moldovan"
];

const schema = z.object({
  name: z.string().min(1, "Name required"),
  dateOfBirth: z.string().optional(),
  country: z.string().optional(),
  phone: z.string().optional(),
  language: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();
  const fileRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    values: {
      name: user?.name ?? "",
      dateOfBirth: user?.dateOfBirth ?? "",
      country: user?.country ?? "",
      phone: user?.phone ?? "",
      language: user?.language ?? "English",
    },
  });

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      const currency = data.country ? (COUNTRY_CURRENCIES[data.country] ?? user?.currency) : user?.currency;
      await updateProfile.mutateAsync({ data: { ...data, currency } });
      queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      toast({ title: "Profile updated!", description: "Your changes have been saved." });
    } catch (err: any) {
      toast({ title: "Update failed", description: err?.data?.error || "Please try again", variant: "destructive" });
    }
  });

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = (ev.target?.result as string).split(",")[1];
      try {
        await uploadAvatar.mutateAsync({ data: { avatarBase64: base64 } });
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        toast({ title: "Profile picture updated!" });
      } catch {
        toast({ title: "Failed to upload photo", variant: "destructive" });
      }
    };
    reader.readAsDataURL(file);
  };

  const initials = user?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) ?? "U";

  return (
    <Layout>
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-black text-foreground">Profile Settings</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your account details</p>
        </div>

        {/* Avatar */}
        <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
          <h2 className="font-bold mb-5">Profile Picture</h2>
          <div className="flex items-center gap-5">
            <div className="relative">
              <Avatar className="w-20 h-20">
                <AvatarImage src={user?.avatarUrl ?? undefined} />
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">{initials}</AvatarFallback>
              </Avatar>
              <button
                className="absolute bottom-0 right-0 w-7 h-7 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors"
                onClick={() => fileRef.current?.click()}
                data-testid="button-upload-avatar"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <div>
              <p className="font-semibold text-sm">{user?.name || "Your Name"}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
              <button
                className="text-xs text-primary hover:underline mt-1"
                onClick={() => fileRef.current?.click()}
              >
                {uploadAvatar.isPending ? "Uploading..." : "Change photo"}
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
              data-testid="input-avatar-file"
            />
          </div>
        </div>

        {/* Personal info */}
        <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
          <h2 className="font-bold mb-5">Personal Information</h2>
          <Form {...form}>
            <form onSubmit={onSubmit} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your full name" data-testid="input-name" {...field} />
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
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value ?? ""}>
                        <FormControl>
                          <SelectTrigger data-testid="select-country">
                            <SelectValue placeholder="Select country" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-64">
                          {COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Language</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value ?? "English"}>
                        <FormControl>
                          <SelectTrigger data-testid="select-language">
                            <SelectValue placeholder="Language" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-64">
                          {LANGUAGES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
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
              <Button type="submit" className="gap-2 font-semibold" disabled={updateProfile.isPending} data-testid="button-save-profile">
                <Save className="w-4 h-4" />
                {updateProfile.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          </Form>
        </div>

        {/* Card details */}
        {user?.cardSaved && (
          <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-5">
              <CreditCard className="w-4 h-4 text-muted-foreground" />
              <h2 className="font-bold">Saved Card</h2>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Card number</span>
                <span className="font-mono font-semibold">{user.cardNumber ?? "****"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expiry</span>
                <span className="font-semibold">{user.cardExpiry ?? "--"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cardholder</span>
                <span className="font-semibold">{user.cardName ?? "--"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phone</span>
                <span className="font-semibold">{user.cardPhone ?? "--"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Billing address</span>
                <span className="font-semibold text-right max-w-48">{user.cardBillingAddress ?? "--"}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
