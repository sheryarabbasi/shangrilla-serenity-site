import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Phone, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { z } from "zod";
import { submitInquiry } from "@/lib/submit-inquiry";
import { InquiryCaptcha } from "./InquiryCaptcha";

const inquirySchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  phone: z.string().trim().min(5, "Please enter your phone number").max(30),
  message: z.string().trim().max(1000).optional(),
});

const Contact = () => {
  const [sending, setSending] = useState(false);
  const [captcha, setCaptcha] = useState("");
  const [captchaVersion, setCaptchaVersion] = useState(0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const parsed = inquirySchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    if (!captcha) {
      toast.error("Please complete the CAPTCHA verification.");
      return;
    }
    const { name, email, phone, message } = parsed.data;
    if (!name || !email || !phone) {
      toast.error("Please enter your name, email and phone number.");
      return;
    }
    setSending(true);
    try {
      const result = await submitInquiry({ name, email, phone, message, captcha });
      if (result.emailed) {
        toast.success("Thank you! Your inquiry has been received.");
      } else {
        toast.success("Your inquiry has been saved. The email notification could not be sent.");
      }
      form.reset();
    } catch {
      toast.error("Sorry, your inquiry could not be sent. Please call or WhatsApp us.");
    } finally {
      setSending(false);
      setCaptcha("");
      setCaptchaVersion((version) => version + 1);
    }
  };

  return (
    <section id="contact" className="py-24 bg-gradient-section">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
            Contact & Booking
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Ready to experience tranquility? Get in touch with us today
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          <div className="space-y-8 animate-fade-in-left">
            <div>
              <h3 className="text-2xl font-semibold mb-6 text-foreground">Get in Touch</h3>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Call Us</p>
                    <a href="tel:+923175622550" className="text-muted-foreground hover:text-primary transition-smooth">
                      +92 317 5622550
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <MessageCircle className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">WhatsApp</p>
                    <a href="https://wa.me/923351152650" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-smooth">
                      +92 335 1152650
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">International</p>
                    <a href="tel:+971558230565" className="text-muted-foreground hover:text-primary transition-smooth">
                      +971 55 8230565
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-card shadow-soft">
              <h4 className="font-semibold text-lg mb-3 text-card-foreground">Check-in & Check-out</h4>
              <div className="space-y-2 text-muted-foreground">
                <p>Check-in: 2:00 PM onwards</p>
                <p>Check-out: 11:00 AM</p>
              </div>
            </div>
          </div>

          <div className="animate-fade-in-right">
            <form onSubmit={handleSubmit} className="space-y-6 p-8 rounded-2xl bg-card shadow-soft">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2 text-card-foreground">
                  Full Name *
                </label>
                <Input 
                  id="name" name="name" 
                  maxLength={100}
                  required 
                  placeholder="Your name"
                  className="bg-background border-border"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2 text-card-foreground">
                  Email *
                </label>
                <Input 
                  id="email" name="email" 
                  maxLength={255}
                  type="email" 
                  required 
                  placeholder="your@email.com"
                  className="bg-background border-border"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium mb-2 text-card-foreground">
                  Phone *
                </label>
                <Input 
                  id="phone" name="phone" 
                  maxLength={30}
                  type="tel" 
                  required 
                  placeholder="+92 XXX XXXXXXX"
                  className="bg-background border-border"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2 text-card-foreground">
                  Message
                </label>
                <Textarea 
                  id="message" name="message" 
                  maxLength={1000}
                  rows={4}
                  placeholder="Tell us about your visit..."
                  className="bg-background border-border resize-none"
                />
              </div>

              <InquiryCaptcha key={captchaVersion} onChange={setCaptcha} />
              <Button 
                type="submit" 
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 transition-smooth text-lg py-6"
                disabled={sending || !captcha}
              >
                {sending ? "Sending..." : "Send Inquiry"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
