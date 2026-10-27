import React from "react";
import { ResumeContact } from "@/types/apex";
import { Mail, Phone, MapPin, Linkedin, Github, User } from "lucide-react";

interface ResumeContactInfoProps {
  contact: ResumeContact;
}

export function ResumeContactInfo({ contact }: ResumeContactInfoProps) {
  return (
    <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3.5">
      <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
          <User className="h-4 w-4" />
        </div>
        <div>
          <span className="block text-sm font-bold text-slate-900">
            {contact.name || "Candidate Profile"}
          </span>
          <span className="block text-[10.5px] text-slate-400 font-normal">
            Extracted Metadata
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs text-slate-600">
        {contact.email && (
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
            <Mail className="h-3.5 w-3.5 text-blue-600 shrink-0" />
            <span className="truncate">{contact.email}</span>
          </div>
        )}
        {contact.phone && (
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
            <Phone className="h-3.5 w-3.5 text-blue-600 shrink-0" />
            <span>{contact.phone}</span>
          </div>
        )}
        {contact.location && (
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
            <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" />
            <span>{contact.location}</span>
          </div>
        )}
        {contact.linkedin && (
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
            <Linkedin className="h-3.5 w-3.5 text-blue-600 shrink-0" />
            <span className="truncate">{contact.linkedin}</span>
          </div>
        )}
        {contact.github && (
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
            <Github className="h-3.5 w-3.5 text-blue-600 shrink-0" />
            <span className="truncate">{contact.github}</span>
          </div>
        )}
      </div>
    </div>
  );
}
