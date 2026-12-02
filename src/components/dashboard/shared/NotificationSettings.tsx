"use client";
// Notification preferences, shown in both dashboards' Settings:
// - a chime for new chat messages (this browser only);
// - desktop notifications (Web Push) when the dashboard is closed — on only after the user turns
//   it on here and the browser grants permission; unavailable states say why.
import React, { useEffect, useState } from "react";
import { Switch } from "antd";
import { Bell } from "lucide-react";
import toast from "react-hot-toast";
import { getSoundEnabled, playChime, setSoundEnabled } from "@/lib/notificationPrefs";
import { currentAvailability, isPushOn, turnPushOff, turnPushOn, type PushAvailability } from "@/lib/pushNotifications";

export default function NotificationSettings() {
  const [sound, setSound] = useState(false);
  const [push, setPush] = useState<{ availability: PushAvailability | null; publicKey: string | null; on: boolean; busy: boolean }>({ availability: null, publicKey: null, on: false, busy: false });

  useEffect(() => {
    setSound(getSoundEnabled());
    let active = true;
    (async () => {
      try {
        const { availability, publicKey } = await currentAvailability();
        const on = availability.ok ? await isPushOn() : false;
        if (active) setPush((p) => ({ ...p, availability, publicKey, on }));
      } catch {
        if (active) setPush((p) => ({ ...p, availability: { ok: false, reason: "server-off", message: "Desktop notifications aren't available yet." } }));
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const toggleSound = (on: boolean) => {
    setSound(on);
    setSoundEnabled(on);
    if (on) playChime(); // a preview, and it unlocks audio for this tab
  };

  const togglePush = async (on: boolean) => {
    if (!push.publicKey && on) return;
    setPush((p) => ({ ...p, busy: true }));
    try {
      if (on) {
        const r = await turnPushOn(push.publicKey as string);
        (r.ok ? toast.success : toast.error)(r.message);
        setPush((p) => ({ ...p, on: r.ok }));
      } else {
        await turnPushOff();
        toast.success("Desktop notifications are off for this browser.");
        setPush((p) => ({ ...p, on: false }));
      }
    } catch {
      toast.error("Could not change desktop notifications. Please try again.");
    } finally {
      setPush((p) => ({ ...p, busy: false }));
    }
  };

  const unavailable = push.availability && !push.availability.ok ? push.availability.message : null;
  return (
    <section className="bg-white rounded-xl shadow-sm border p-4 sm:p-6" aria-labelledby="notification-settings">
      <h2 id="notification-settings" className="flex items-center text-lg font-semibold text-gray-900 mb-4">
        <Bell className="w-5 h-5 mr-2 text-gray-500" aria-hidden /> Notifications
      </h2>
      <div className="flex items-start justify-between gap-4 py-2">
        <div>
          <p className="font-medium text-gray-900" id="notif-sound">Sound for new messages</p>
          <p className="text-sm text-gray-500">A short chime when a message arrives while the dashboard is open. This browser only.</p>
        </div>
        <Switch checked={sound} onChange={toggleSound} aria-labelledby="notif-sound" />
      </div>
      <div className="flex items-start justify-between gap-4 py-2 border-t mt-2 pt-4">
        <div>
          <p className="font-medium text-gray-900" id="notif-desktop">Desktop notifications</p>
          <p className="text-sm text-gray-500">
            {unavailable ?? "Get notified about new messages when the dashboard is closed. Notifications don't include the message text."}
          </p>
        </div>
        <Switch checked={push.on} loading={push.busy || !push.availability} disabled={!!unavailable} onChange={togglePush} aria-labelledby="notif-desktop" />
      </div>
    </section>
  );
}
