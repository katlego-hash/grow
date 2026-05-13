import { Link, useLocation } from "wouter";
import { useCreateProperty, getListPropertiesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Building2 } from "lucide-react";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  location: z.string().min(1, "Location is required"),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  targetAmount: z.coerce.number().positive("Must be a positive number"),
  expectedReturn: z.coerce.number().positive("Must be a positive number"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function PropertyNew() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createProperty = useCreateProperty();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      location: "",
      description: "",
      imageUrl: "",
      targetAmount: 0,
      expectedReturn: 0,
      startDate: "",
      endDate: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    createProperty.mutate(
      { data: values },
      {
        onSuccess: (property) => {
          queryClient.invalidateQueries({ queryKey: getListPropertiesQueryKey() });
          toast({ title: "Property deal created" });
          setLocation(`/properties/${property.id}`);
        },
        onError: () => {
          toast({ title: "Failed to create property", variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link href="/properties"><ArrowLeft className="w-4 h-4 mr-1" />Properties</Link>
        </Button>
      </div>

      <div>
        <div className="flex items-center gap-3 mb-2">
          <Building2 className="w-6 h-6 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight">New Property Deal</h1>
        </div>
        <p className="text-muted-foreground">Add a new property investment deal to the syndicate.</p>
      </div>

      <Card className="border-border bg-card">
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Property Name</FormLabel>
                    <FormControl><Input data-testid="input-name" placeholder="Sandton Central Mixed-Use" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="location" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Location</FormLabel>
                    <FormControl><Input data-testid="input-location" placeholder="Sandton, Johannesburg" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="targetAmount" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Capital (ZAR)</FormLabel>
                    <FormControl><Input data-testid="input-target-amount" type="number" placeholder="5000000" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="expectedReturn" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target IRR (%)</FormLabel>
                    <FormControl><Input data-testid="input-expected-return" type="number" step="0.1" placeholder="14.5" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="startDate" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date</FormLabel>
                    <FormControl><Input data-testid="input-start-date" type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="endDate" render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date</FormLabel>
                    <FormControl><Input data-testid="input-end-date" type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="imageUrl" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Image URL (optional)</FormLabel>
                    <FormControl><Input data-testid="input-image-url" placeholder="https://..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl><Textarea data-testid="input-description" placeholder="Describe the property deal..." rows={4} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="flex gap-3 pt-2">
                <Button data-testid="button-submit" type="submit" disabled={createProperty.isPending} className="font-semibold">
                  {createProperty.isPending ? "Creating..." : "Create Deal"}
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/properties">Cancel</Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
