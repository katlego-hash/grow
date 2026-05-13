import { Link, useLocation } from "wouter";
import { useCreateInvestor, getListInvestorsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, UserPlus } from "lucide-react";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().optional(),
  idNumber: z.string().optional(),
  bankAccount: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function InvestorNew() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createInvestor = useCreateInvestor();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      idNumber: "",
      bankAccount: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    createInvestor.mutate(
      { data: values },
      {
        onSuccess: (investor) => {
          queryClient.invalidateQueries({ queryKey: getListInvestorsQueryKey() });
          toast({ title: "Investor added" });
          setLocation(`/investors/${investor.id}`);
        },
        onError: () => {
          toast({ title: "Failed to add investor", variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link href="/investors"><ArrowLeft className="w-4 h-4 mr-1" />Investors</Link>
        </Button>
      </div>

      <div>
        <div className="flex items-center gap-3 mb-2">
          <UserPlus className="w-6 h-6 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight">Add Investor</h1>
        </div>
        <p className="text-muted-foreground">Onboard a new member to the syndicate.</p>
      </div>

      <Card className="border-border bg-card">
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input data-testid="input-name" placeholder="Thabo Nkosi" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl><Input data-testid="input-email" type="email" placeholder="thabo@example.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl><Input data-testid="input-phone" placeholder="+27 82 000 0000" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="idNumber" render={({ field }) => (
                  <FormItem>
                    <FormLabel>SA ID Number</FormLabel>
                    <FormControl><Input data-testid="input-id-number" placeholder="8603125432089" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="bankAccount" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bank Account</FormLabel>
                    <FormControl><Input data-testid="input-bank-account" placeholder="FNB 62834109221" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="flex gap-3 pt-2">
                <Button data-testid="button-submit" type="submit" disabled={createInvestor.isPending} className="font-semibold">
                  {createInvestor.isPending ? "Adding..." : "Add Investor"}
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/investors">Cancel</Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
