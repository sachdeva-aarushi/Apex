import React from "react";
import { ResumeContact } from "@/types/apex";
import { Mail, Phone, MapPin, Linkedin, Github, User } from "lucide-react";

interface ResumeContactInfoProps {
  contact: ResumeContact;
}

export function ResumeContactInfo({ contact }: ResumeContactInfoProps) {
  return (
    <div className="p-5 rounded-2xl border border-[#E4E4E7] bg-white shadow-xs space-y-3.5">
      <div className="flex items-center gap-2.5 text-xs font-bold text-[#141414] border-b border-[#E4E4E7] pb-3">
        <div className="w-8 h-8 rounded-xl bg-neutral-100 text-[#141414] border border-neutral-200/80 flex items-center justify-center font-bold">
          <User className="h-4 w-4" />
        </div>
        <div>
          <span className="block text-sm font-bold text-[#141414]">
            {contact.name || "Candidate Profile"}
          </span>
          <span className="block text-[10px] uppercase font-semibold text-neutral-400">
            Extracted Metadata
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs text-neutral-700">
        {contact.email && (
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50/80 border border-neutral-200/80 font-medium">
            <Mail className="h-3.5 w-3.5 text-neutral-800 shrink-0" />
            <span className="truncate">{contact.email}</span>
          </div>
        )}
        {contact.phone && (
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50/80 border border-neutral-200/80 font-medium">
            <Phone className="h-3.5 w-3.5 text-neutral-800 shrink-0" />
            <span>{contact.phone}</span>
          </div>
        )}
        {contact.location && (
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50/80 border border-neutral-200/80 font-medium">
            <MapPin className="h-3.5 w-3.5 text-neutral-800 shrink-0" />
            <span>{contact.location}</span>
          </div>
        )}
        {contact.linkedin && (
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50/80 border border-neutral-200/80 font-medium">
            <Linkedin className="h-3.5 w-3.5 text-neutral-800 shrink-0" />
            <span className="truncate">{contact.linkedin}</span>
          </div>
        )}
        {contact.github && (
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50/80 border border-neutral-200/80 font-medium">
            <Github className="h-3.5 w-3.5 text-neutral-800 shrink-0" />
            <span className="truncate">{contact.github}</span>
          </div>
        )}
      </div>
    </div>
  );
}
