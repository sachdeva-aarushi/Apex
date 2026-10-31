"use client";

import React from "react";
import { ResumeContact } from "@/types/apex";
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  User,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

interface ResumeContactInfoProps {
  contact: ResumeContact;
}

export function ResumeContactInfo({ contact }: ResumeContactInfoProps) {
  if (!contact) return null;

  return (
    <div className="p-5 sm:p-6 rounded-3xl border border-neutral-200/90 bg-white shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-neutral-200/80 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-[#141414] shadow-2xs font-bold">
            <User className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[#141414] tracking-tight">
                {contact.name || "Candidate Profile"}
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10px] font-bold text-emerald-800">
                <ShieldCheck className="h-3 w-3 text-emerald-600" />
                Verified Metadata
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 font-normal">
              Direct contact channels extracted from candidate header
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
        {contact.email && (
          <a
            href={`mailto:${contact.email}`}
            className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50/70 border border-neutral-200/80 hover:bg-neutral-100/70 hover:border-neutral-300 text-neutral-800 transition group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-white border border-neutral-200/80 flex items-center justify-center text-neutral-700 shadow-2xs shrink-0">
                <Mail className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                  Email
                </p>
                <p className="font-semibold text-[#141414] truncate">{contact.email}</p>
              </div>
            </div>
            <ExternalLink className="h-3 w-3 text-neutral-400 group-hover:text-neutral-700 opacity-0 group-hover:opacity-100 transition shrink-0 ml-1" />
          </a>
        )}

        {contact.phone && (
          <a
            href={`tel:${contact.phone}`}
            className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50/70 border border-neutral-200/80 hover:bg-neutral-100/70 hover:border-neutral-300 text-neutral-800 transition group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-white border border-neutral-200/80 flex items-center justify-center text-neutral-700 shadow-2xs shrink-0">
                <Phone className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                  Phone
                </p>
                <p className="font-semibold text-[#141414] truncate">{contact.phone}</p>
              </div>
            </div>
            <ExternalLink className="h-3 w-3 text-neutral-400 group-hover:text-neutral-700 opacity-0 group-hover:opacity-100 transition shrink-0 ml-1" />
          </a>
        )}

        {contact.location && (
          <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-neutral-50/70 border border-neutral-200/80 text-neutral-800">
            <div className="w-7 h-7 rounded-lg bg-white border border-neutral-200/80 flex items-center justify-center text-neutral-700 shadow-2xs shrink-0">
              <MapPin className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                Location
              </p>
              <p className="font-semibold text-[#141414] truncate">{contact.location}</p>
            </div>
          </div>
        )}

        {contact.linkedin && (
          <a
            href={
              contact.linkedin.startsWith("http")
                ? contact.linkedin
                : `https://${contact.linkedin}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50/70 border border-neutral-200/80 hover:bg-neutral-100/70 hover:border-neutral-300 text-neutral-800 transition group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-white border border-neutral-200/80 flex items-center justify-center text-neutral-700 shadow-2xs shrink-0">
                <Linkedin className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                  LinkedIn Profile
                </p>
                <p className="font-semibold text-[#141414] truncate">{contact.linkedin}</p>
              </div>
            </div>
            <ExternalLink className="h-3 w-3 text-neutral-400 group-hover:text-neutral-700 opacity-0 group-hover:opacity-100 transition shrink-0 ml-1" />
          </a>
        )}

        {contact.github && (
          <a
            href={
              contact.github.startsWith("http")
                ? contact.github
                : `https://${contact.github}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50/70 border border-neutral-200/80 hover:bg-neutral-100/70 hover:border-neutral-300 text-neutral-800 transition group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-white border border-neutral-200/80 flex items-center justify-center text-neutral-700 shadow-2xs shrink-0">
                <Github className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                  GitHub Profile
                </p>
                <p className="font-semibold text-[#141414] truncate">{contact.github}</p>
              </div>
            </div>
            <ExternalLink className="h-3 w-3 text-neutral-400 group-hover:text-neutral-700 opacity-0 group-hover:opacity-100 transition shrink-0 ml-1" />
          </a>
        )}
      </div>
    </div>
  );
}
