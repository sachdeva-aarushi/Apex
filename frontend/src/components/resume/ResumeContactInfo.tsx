import React from "react";
import { ResumeContact } from "@/types/apex";
import { Mail, Phone, MapPin, Linkedin, Github, User } from "lucide-react";

interface ResumeContactInfoProps {
  contact: ResumeContact;
}

export function ResumeContactInfo({ contact }: ResumeContactInfoProps) {
  return (
    <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-3">
      <div className="flex items-center gap-2 text-sm font-semibold text-white">
        <User className="h-4 w-4 text-indigo-400" />
        <span>{contact.name || "Candidate Name"}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs text-slate-300">
        {contact.email && (
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 text-slate-500" />
            <span className="truncate">{contact.email}</span>
          </div>
        )}
        {contact.phone && (
          <div className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 text-slate-500" />
            <span>{contact.phone}</span>
          </div>
        )}
        {contact.location && (
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-slate-500" />
            <span>{contact.location}</span>
          </div>
        )}
        {contact.linkedin && (
          <div className="flex items-center gap-2">
            <Linkedin className="h-3.5 w-3.5 text-slate-500" />
            <span className="truncate">{contact.linkedin}</span>
          </div>
        )}
        {contact.github && (
          <div className="flex items-center gap-2">
            <Github className="h-3.5 w-3.5 text-slate-500" />
            <span className="truncate">{contact.github}</span>
          </div>
        )}
      </div>
    </div>
  );
}
