"use client";

import type React from "react";
import { useRef } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { toast } from "sonner";
import CalComButton from "./cal-component";
import { ArrowRightIcon } from "lucide-react";
import emailjs from "@emailjs/browser";
import { Label } from "./ui/label";
import VisitorCounter from "./visitor-count";
import { Reveal } from "./transit/reveal";
import { socialLinks } from "@/data/social-links";

export function ContactSection() {
  const form = useRef<HTMLFormElement>(null);
  const email = socialLinks.find((l) => l.name === "Email")!.href;
  const others = socialLinks.filter((l) => l.name !== "Email" && l.href.startsWith("http"));

  const submitForm = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    emailjs
      .sendForm("service_o1b9i7m", "template_pdd27nv", form.current as HTMLFormElement, {
        publicKey: "-AeaiHrYYlm043wqv",
      })
      .then(
        () => {
          toast.success("Message sent successfully!");
          form.current?.reset();
        },
        (error: { text: string }) => {
          toast.error("Failed to send message. Please try again.");
          console.error(error.text);
        },
      );
  };

  return (
    <section
      id="contact"
      className="relative z-[1] pb-16 pl-12 pr-5 pt-[clamp(80px,13vh,150px)] sm:pl-14 md:pl-[112px] md:pr-8"
    >
      <p data-stop className="mb-3 font-mono text-[13px] text-muted-foreground">
        Last stop
      </p>
      <Reveal>
        <h2 className="text-[clamp(46px,8.4vw,136px)] font-semibold leading-[0.9] tracking-[-0.05em]">
          Change here
          <br />
          for a chat.
        </h2>
        <p className="mt-6 max-w-lg text-lg text-muted-foreground">
          Write to me, book a call, or send a note below.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a
            href={email}
            className="inline-flex h-12 items-center rounded-full bg-foreground px-6 font-medium text-background transition-transform hover:-translate-y-0.5"
          >
            Email me
          </a>
          {others.map((l) => (
            <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className="font-medium underline-offset-4 hover:underline">
              {l.name}
            </a>
          ))}
        </div>
      </Reveal>

      <div className="mt-14 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
        <Reveal>
          <form className="space-y-4" ref={form} onSubmit={submitForm}>
            <h3 className="text-xl font-semibold">Send a note</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="from_name">Name</Label>
                <Input id="from_name" name="from_name" placeholder="Your name" autoComplete="name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="from_email">Email</Label>
                <Input id="from_email" name="from_email" type="email" placeholder="you@example.com" autoComplete="email" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" name="subject" placeholder="Project inquiry" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" name="message" className="resize-none" placeholder="Tell me about your project" rows={5} />
            </div>
            <Button type="submit" effect="expandIcon" icon={ArrowRightIcon} iconPlacement="right" className="w-full sm:w-auto">
              Send
            </Button>
          </form>
        </Reveal>

        <Reveal delay={0.1} className="space-y-6">
          <div className="rounded-xl border border-border p-6">
            <h3 className="text-xl font-semibold">Rather talk?</h3>
            <p className="mt-1 text-muted-foreground">Book a call and we can go through your project.</p>
            <div className="mt-5">
              <CalComButton />
            </div>
          </div>
          <VisitorCounter />
        </Reveal>
      </div>
    </section>
  );
}
