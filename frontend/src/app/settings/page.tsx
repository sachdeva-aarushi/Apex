"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PageShell } from "@/components/layout/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CandidateProfile, CulturePreferences } from "@/types/apex";
import {
  User,
  Sliders,
  Bell,
  Shield,
  Check,
  Copy,
  Download,
  Trash2,
  LogOut,
  Loader2,
  AlertCircle,
  Sparkles,
} from "lucide-react";

interface AppNotificationSettings {
  benchmarkAlerts: boolean;
  readinessDigest: boolean;
  advisorSuggestions: boolean;
  profileVisibility: "private" | "benchmark_pool";
}

const DEFAULT_NOTIFICATION_SETTINGS: AppNotificationSettings = {
  benchmarkAlerts: true,
  readinessDigest: false,
  advisorSuggestions: true,
  profileVisibility: "private",
};

export default function SettingsPage() {
  const { user, candidateId, signOut } = useAuth();
  const { profile: serverProfile, saveProfile, isSaving } = useProfile(candidateId);

  // ── Account Information State ──────────────────────────────────────────
  const [name, setName] = useState<string>("");
  const [headline, setHeadline] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [accountFeedback, setAccountFeedback] = useState<string | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);

  // ── Career Preferences State ───────────────────────────────────────────
  const [targetRole, setTargetRole] = useState<string>("");
  const [culture, setCulture] = useState<CulturePreferences>({
    burnout_tolerance: 5,
    remote_preference: 8,
    collaboration_level: 8,
    pace_of_work: 7,
    innovation_appetite: 8,
  });
  const [careerFeedback, setCareerFeedback] = useState<string | null>(null);

  // ── Notifications & Privacy State ──────────────────────────────────────
  const [appSettings, setAppSettings] = useState<AppNotificationSettings>(DEFAULT_NOTIFICATION_SETTINGS);
  const [settingsFeedback, setSettingsFeedback] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);

  // ── Load initial data from localStorage or serverProfile ───────────────
  useEffect(() => {
    // 1. Account info
    try {
      const storedProfileRaw = localStorage.getItem("apex_profile");
      if (storedProfileRaw) {
        const parsed = JSON.parse(storedProfileRaw);
        if (parsed.name || parsed.contact_info?.name) {
          setName(parsed.name || parsed.contact_info?.name || "");
        }
        if (parsed.headline) setHeadline(parsed.headline);
        if (parsed.email || parsed.contact_info?.email) {
          setEmail(parsed.email || parsed.contact_info?.email || "");
        }
        if (parsed.location || parsed.contact_info?.location) {
          setLocation(parsed.location || parsed.contact_info?.location || "");
        }
        if (parsed.culture_preferences) {
          setCulture((prev) => ({ ...prev, ...parsed.culture_preferences }));
        }
      } else if (serverProfile) {
        if (serverProfile.name) setName(serverProfile.name);
        if (serverProfile.headline) setHeadline(serverProfile.headline);
        if (serverProfile.email) setEmail(serverProfile.email);
        if (serverProfile.location) setLocation(serverProfile.location);
        if (serverProfile.culture_preferences) {
          setCulture((prev) => ({ ...prev, ...serverProfile.culture_preferences }));
        }
      }

      // Check apex_user fallback for email/name
      if (!name && user?.name) setName(user.name);
      if (!email && user?.email) setEmail(user.email);
      if (!headline && user?.role) setHeadline(user.role);

      // Check last JD for target role
      const storedJd = localStorage.getItem("apex_last_jd");
      if (storedJd) {
        const jdParsed = JSON.parse(storedJd);
        if (jdParsed.job_title) setTargetRole(jdParsed.job_title);
      }

      // 2. Notification & privacy settings
      const storedSettings = localStorage.getItem("apex_settings");
      if (storedSettings) {
        setAppSettings({ ...DEFAULT_NOTIFICATION_SETTINGS, ...JSON.parse(storedSettings) });
      }
    } catch {
      // Ignore parse errors
    }
  }, [user, serverProfile]);

  // ── Handlers ───────────────────────────────────────────────────────────
  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountFeedback(null);
    setAccountError(null);

    try {
      const storedProfileRaw = localStorage.getItem("apex_profile");
      const currentProfile: CandidateProfile = storedProfileRaw
        ? JSON.parse(storedProfileRaw)
        : {
            candidate_id: candidateId,
            skills: [],
          };

      const updatedProfile: CandidateProfile = {
        ...currentProfile,
        candidate_id: candidateId,
        name: name.trim() || undefined,
        headline: headline.trim() || undefined,
        email: email.trim() || undefined,
        location: location.trim() || undefined,
      };

      // Persist locally
      localStorage.setItem("apex_profile", JSON.stringify(updatedProfile));

      // Sync with user session
      if (user) {
        const updatedUser = {
          ...user,
          name: name.trim() || user.name,
          role: headline.trim() || user.role,
        };
        localStorage.setItem("apex_user", JSON.stringify(updatedUser));
      }

      // Persist via profile API if available
      try {
        await saveProfile(updatedProfile);
      } catch {
        // Backend optional in local offline mode
      }

      setAccountFeedback("Account information saved successfully.");
      setTimeout(() => setAccountFeedback(null), 3000);
    } catch (err: any) {
      setAccountError("Unable to save account details. Please try again.");
      setTimeout(() => setAccountError(null), 4000);
    }
  };

  const handleSaveCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    setCareerFeedback(null);

    try {
      const storedProfileRaw = localStorage.getItem("apex_profile");
      const currentProfile: CandidateProfile = storedProfileRaw
        ? JSON.parse(storedProfileRaw)
        : {
            candidate_id: candidateId,
            skills: [],
          };

      const updatedProfile: CandidateProfile = {
        ...currentProfile,
        culture_preferences: culture,
      };

      localStorage.setItem("apex_profile", JSON.stringify(updatedProfile));

      // If targetRole was provided, persist to last JD context
      if (targetRole.trim()) {
        const storedJd = localStorage.getItem("apex_last_jd");
        const existingJd = storedJd ? JSON.parse(storedJd) : {};
        localStorage.setItem(
          "apex_last_jd",
          JSON.stringify({ ...existingJd, job_title: targetRole.trim() })
        );
      }

      try {
        await saveProfile(updatedProfile);
      } catch {
        // Backend optional
      }

      setCareerFeedback("Career preferences updated.");
      setTimeout(() => setCareerFeedback(null), 3000);
    } catch {
      setCareerFeedback("Failed to update preferences.");
      setTimeout(() => setCareerFeedback(null), 3000);
    }
  };

  const handleToggleNotification = (key: keyof AppNotificationSettings) => {
    const updated = {
      ...appSettings,
      [key]: !appSettings[key],
    };
    setAppSettings(updated);
    localStorage.setItem("apex_settings", JSON.stringify(updated));
    setSettingsFeedback("Preferences saved.");
    setTimeout(() => setSettingsFeedback(null), 2000);
  };

  const handleVisibilityChange = (value: "private" | "benchmark_pool") => {
    const updated = {
      ...appSettings,
      profileVisibility: value,
    };
    setAppSettings(updated);
    localStorage.setItem("apex_settings", JSON.stringify(updated));
    setSettingsFeedback("Visibility updated.");
    setTimeout(() => setSettingsFeedback(null), 2000);
  };

  const handleCopyCandidateId = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(candidateId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const handleExportProfile = () => {
    try {
      const stored = localStorage.getItem("apex_profile");
      const dataStr =
        "data:text/json;charset=utf-8," +
        encodeURIComponent(stored || JSON.stringify({ candidate_id: candidateId, skills: [] }, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `apex-profile-${candidateId.slice(0, 8)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch {
      // ignore
    }
  };

  const handleClearLocalCache = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("apex_profile");
      localStorage.removeItem("apex_last_jd");
      localStorage.removeItem("apex_settings");
      setCacheCleared(true);
      setTimeout(() => setCacheCleared(false), 3000);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--page-shell-bg)] text-[#141414] dark:text-neutral-100 selection:bg-neutral-200 selection:text-black">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <PageShell
          title="Settings"
          subtitle="Manage your account profile, career alignment parameters, notification preferences, and privacy controls."
          contentClassName="max-w-3xl"
        >
          <div className="space-y-6 sm:space-y-8">
            {/* ── 1. ACCOUNT INFORMATION ─────────────────────────────────── */}
            <section
              aria-labelledby="account-heading"
              className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-7 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-[#E4E4E7] dark:border-neutral-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[#141414] dark:text-white flex items-center justify-center border border-neutral-200 dark:border-neutral-700">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 id="account-heading" className="text-sm font-bold text-[#141414] dark:text-white">
                      Account & Identity
                    </h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Primary candidate details used across benchmarks and resume evaluations.
                    </p>
                  </div>
                </div>

                {accountFeedback && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full animate-fadeIn">
                    <Check className="h-3 w-3" />
                    <span>Saved</span>
                  </span>
                )}
              </div>

              {accountError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>{accountError}</span>
                </div>
              )}

              <form onSubmit={handleSaveAccount} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="settings-name" className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Full Name
                    </label>
                    <Input
                      id="settings-name"
                      type="text"
                      placeholder="e.g. Alex Chen"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="text-xs"
                    />
                  </div>

                  {/* Professional Headline */}
                  <div className="space-y-1.5">
                    <label htmlFor="settings-headline" className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Professional Title
                    </label>
                    <Input
                      id="settings-headline"
                      type="text"
                      placeholder="e.g. Senior Full-Stack Engineer"
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      className="text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Email */}
                  <div className="space-y-1.5">
                    <label htmlFor="settings-email" className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Email Address
                    </label>
                    <Input
                      id="settings-email"
                      type="email"
                      placeholder="name@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="text-xs"
                    />
                  </div>

                  {/* Location */}
                  <div className="space-y-1.5">
                    <label htmlFor="settings-location" className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Base Location
                    </label>
                    <Input
                      id="settings-location"
                      type="text"
                      placeholder="e.g. San Francisco, CA / Remote"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="text-xs"
                    />
                  </div>
                </div>

                {/* Candidate Identifier */}
                <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                      Candidate ID
                    </span>
                    <p className="text-xs font-mono text-neutral-600 dark:text-neutral-400 select-all">
                      {candidateId}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyCandidateId}
                    className="gap-1.5 text-xs self-start sm:self-auto"
                  >
                    {copiedId ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy ID</span>
                      </>
                    )}
                  </Button>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    disabled={isSaving}
                    className="bg-[#141414] text-white hover:bg-neutral-800 dark:bg-white dark:text-[#141414] dark:hover:bg-neutral-200 text-xs px-5 h-9"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin mr-2" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>Save Account</span>
                    )}
                  </Button>
                </div>
              </form>
            </section>

            {/* ── 2. CAREER & WORK PREFERENCES ───────────────────────────── */}
            <section
              aria-labelledby="career-heading"
              className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-7 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-[#E4E4E7] dark:border-neutral-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[#141414] dark:text-white flex items-center justify-center border border-neutral-200 dark:border-neutral-700">
                    <Sliders className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 id="career-heading" className="text-sm font-bold text-[#141414] dark:text-white">
                      Career & Operating Model
                    </h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Calibrate role parameters and workplace cultural dynamics for match rankings.
                    </p>
                  </div>
                </div>

                {careerFeedback && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full animate-fadeIn">
                    <Check className="h-3 w-3" />
                    <span>Saved</span>
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveCareer} className="space-y-5">
                {/* Target Role Target */}
                <div className="space-y-1.5">
                  <label htmlFor="settings-target-role" className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Target Role Benchmark
                  </label>
                  <Input
                    id="settings-target-role"
                    type="text"
                    placeholder="e.g. Software Engineer Benchmark"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="text-xs"
                  />
                  <p className="text-[11px] text-neutral-400">
                    Used to align two-pass semantic matching criteria and gap roadmaps.
                  </p>
                </div>

                {/* Remote vs On-Site Dynamics */}
                {(() => {
                  const remoteVal = culture.remote_preference ?? 8;
                  const collabVal = culture.collaboration_level ?? 8;
                  const paceVal = culture.pace_of_work ?? 7;

                  return (
                    <>
                      <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                            Work Arrangement
                          </span>
                          <span className="text-neutral-500 font-mono text-[11px]">
                            {remoteVal >= 8
                              ? "Remote / Async-First"
                              : remoteVal >= 5
                              ? "Hybrid Flexible"
                              : "On-Site Office"}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { label: "On-Site", val: 2 },
                            { label: "Hybrid", val: 6 },
                            { label: "Remote-First", val: 9 },
                          ].map((option) => (
                            <button
                              key={option.label}
                              type="button"
                              onClick={() =>
                                setCulture((prev) => ({ ...prev, remote_preference: option.val }))
                              }
                              className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                                (option.val === 2 && remoteVal < 5) ||
                                (option.val === 6 && remoteVal >= 5 && remoteVal < 8) ||
                                (option.val === 9 && remoteVal >= 8)
                                  ? "bg-[#141414] text-white border-black dark:bg-white dark:text-black font-semibold"
                                  : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100 dark:bg-neutral-800 dark:border-neutral-700 dark:text-neutral-300"
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Team Collaboration vs Solo Autonomy */}
                      <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                            Team Collaboration Style
                          </span>
                          <span className="text-neutral-500 font-mono text-[11px]">
                            {collabVal >= 8
                              ? "Pairing & Consensus"
                              : collabVal >= 5
                              ? "Balanced Teamwork"
                              : "Solo Autonomy"}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { label: "Solo Autonomy", val: 3 },
                            { label: "Balanced", val: 6 },
                            { label: "Pairing & Consensus", val: 9 },
                          ].map((option) => (
                            <button
                              key={option.label}
                              type="button"
                              onClick={() =>
                                setCulture((prev) => ({ ...prev, collaboration_level: option.val }))
                              }
                              className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                                (option.val === 3 && collabVal < 5) ||
                                (option.val === 6 && collabVal >= 5 && collabVal < 8) ||
                                (option.val === 9 && collabVal >= 8)
                                  ? "bg-[#141414] text-white border-black dark:bg-white dark:text-black font-semibold"
                                  : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100 dark:bg-neutral-800 dark:border-neutral-700 dark:text-neutral-300"
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Pace of Work */}
                      <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                            Pace & Release Cadence
                          </span>
                          <span className="text-neutral-500 font-mono text-[11px]">
                            {paceVal >= 8
                              ? "Continuous Rapid Shipping"
                              : paceVal >= 5
                              ? "Standard Sprints"
                              : "Methodical Multi-Quarter"}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { label: "Methodical", val: 3 },
                            { label: "Standard", val: 6 },
                            { label: "Rapid Shipping", val: 9 },
                          ].map((option) => (
                            <button
                              key={option.label}
                              type="button"
                              onClick={() =>
                                setCulture((prev) => ({ ...prev, pace_of_work: option.val }))
                              }
                              className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                                (option.val === 3 && paceVal < 5) ||
                                (option.val === 6 && paceVal >= 5 && paceVal < 8) ||
                                (option.val === 9 && paceVal >= 8)
                                  ? "bg-[#141414] text-white border-black dark:bg-white dark:text-black font-semibold"
                                  : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100 dark:bg-neutral-800 dark:border-neutral-700 dark:text-neutral-300"
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  );
                })()}

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    className="bg-[#141414] text-white hover:bg-neutral-800 dark:bg-white dark:text-[#141414] dark:hover:bg-neutral-200 text-xs px-5 h-9"
                  >
                    Update Preferences
                  </Button>
                </div>
              </form>
            </section>

            {/* ── 3. NOTIFICATIONS & DIGESTS ─────────────────────────────── */}
            <section
              aria-labelledby="notifications-heading"
              className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-7 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#E4E4E7] dark:border-neutral-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[#141414] dark:text-white flex items-center justify-center border border-neutral-200 dark:border-neutral-700">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 id="notifications-heading" className="text-sm font-bold text-[#141414] dark:text-white">
                      Notifications & Alerts
                    </h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Configure automated benchmark alerts and digest updates.
                    </p>
                  </div>
                </div>

                {settingsFeedback && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full animate-fadeIn">
                    <Check className="h-3 w-3" />
                    <span>Saved</span>
                  </span>
                )}
              </div>

              <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {/* Benchmark Updates */}
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xs font-semibold text-[#141414] dark:text-white">
                      Target Benchmark Criteria Updates
                    </h3>
                    <p className="text-[11px] text-neutral-500 leading-normal">
                      Receive notices when evaluated enterprise role bars or skill taxonomies are updated.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={appSettings.benchmarkAlerts}
                    onClick={() => handleToggleNotification("benchmarkAlerts")}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      appSettings.benchmarkAlerts ? "bg-[#141414] dark:bg-white" : "bg-neutral-200 dark:bg-neutral-700"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white dark:bg-neutral-900 shadow ring-0 transition duration-200 ease-in-out ${
                        appSettings.benchmarkAlerts ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Weekly Readiness Digest */}
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xs font-semibold text-[#141414] dark:text-white">
                      Weekly Talent Readiness Digest
                    </h3>
                    <p className="text-[11px] text-neutral-500 leading-normal">
                      Summary of skill calibration velocity, deficit trends, and curated study topics.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={appSettings.readinessDigest}
                    onClick={() => handleToggleNotification("readinessDigest")}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      appSettings.readinessDigest ? "bg-[#141414] dark:bg-white" : "bg-neutral-200 dark:bg-neutral-700"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white dark:bg-neutral-900 shadow ring-0 transition duration-200 ease-in-out ${
                        appSettings.readinessDigest ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* AI Advisor Mentorship Prompts */}
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xs font-semibold text-[#141414] dark:text-white">
                      AI Career Mentor Suggestions
                    </h3>
                    <p className="text-[11px] text-neutral-500 leading-normal">
                      Proactive reminders when Pathly generates actionable interview or roadmap tasks.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={appSettings.advisorSuggestions}
                    onClick={() => handleToggleNotification("advisorSuggestions")}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      appSettings.advisorSuggestions ? "bg-[#141414] dark:bg-white" : "bg-neutral-200 dark:bg-neutral-700"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white dark:bg-neutral-900 shadow ring-0 transition duration-200 ease-in-out ${
                        appSettings.advisorSuggestions ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </section>

            {/* ── 4. PRIVACY, DATA & SESSION ─────────────────────────────── */}
            <section
              aria-labelledby="privacy-heading"
              className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-7 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 space-y-6"
            >
              <div className="flex items-center gap-2.5 border-b border-[#E4E4E7] dark:border-neutral-800 pb-3">
                <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-[#141414] dark:text-white flex items-center justify-center border border-neutral-200 dark:border-neutral-700">
                  <Shield className="h-4 w-4" />
                </div>
                <div>
                  <h2 id="privacy-heading" className="text-sm font-bold text-[#141414] dark:text-white">
                    Privacy, Data & Session
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Control data export, local cache clearing, and active candidate sessions.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Profile Visibility */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 block">
                    Profile Data Visibility
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      onClick={() => handleVisibilityChange("private")}
                      className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                        appSettings.profileVisibility === "private"
                          ? "border-[#141414] bg-neutral-50 dark:border-white dark:bg-neutral-800/60"
                          : "border-neutral-200 hover:bg-neutral-50 dark:border-neutral-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name="visibility"
                        checked={appSettings.profileVisibility === "private"}
                        onChange={() => handleVisibilityChange("private")}
                        className="mt-0.5 accent-black"
                      />
                      <div>
                        <span className="text-xs font-bold text-[#141414] dark:text-white block">
                          Private (Local Only)
                        </span>
                        <span className="text-[11px] text-neutral-500 leading-snug block">
                          Skills and parsed resumes remain confined to your current browser workspace.
                        </span>
                      </div>
                    </label>

                    <label
                      onClick={() => handleVisibilityChange("benchmark_pool")}
                      className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                        appSettings.profileVisibility === "benchmark_pool"
                          ? "border-[#141414] bg-neutral-50 dark:border-white dark:bg-neutral-800/60"
                          : "border-neutral-200 hover:bg-neutral-50 dark:border-neutral-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name="visibility"
                        checked={appSettings.profileVisibility === "benchmark_pool"}
                        onChange={() => handleVisibilityChange("benchmark_pool")}
                        className="mt-0.5 accent-black"
                      />
                      <div>
                        <span className="text-xs font-bold text-[#141414] dark:text-white block">
                          Anonymous Benchmark Pool
                        </span>
                        <span className="text-[11px] text-neutral-500 leading-snug block">
                          Anonymized skill vectors are compared against aggregate candidate percentiles.
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Data Export & Cache Clearing */}
                <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-semibold text-[#141414] dark:text-white">
                      Profile Archive & Data Export
                    </h3>
                    <p className="text-[11px] text-neutral-500">
                      Download your calibrated competencies and work timeline as structured JSON.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleExportProfile}
                    className="gap-1.5 text-xs self-start sm:self-auto shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export JSON</span>
                  </Button>
                </div>

                {/* Reset Local Cache */}
                <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                      Reset Local Calibration Cache
                    </h3>
                    <p className="text-[11px] text-neutral-500">
                      Clears locally stored profile drafts, cached JDs, and candidate settings.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleClearLocalCache}
                    className="gap-1.5 text-xs self-start sm:self-auto shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{cacheCleared ? "Cache Cleared" : "Clear Cache"}</span>
                  </Button>
                </div>

                {/* Session Sign Out */}
                <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                      Active Candidate Session
                    </span>
                    <p className="text-xs font-medium text-[#141414] dark:text-white mt-0.5">
                      {user?.email || "candidate@apex.ai"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={signOut}
                    className="gap-1.5 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 dark:border-red-900/50 self-start sm:self-auto shrink-0"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </Button>
                </div>
              </div>
            </section>
          </div>
        </PageShell>
      </div>
    </div>
  );
}
