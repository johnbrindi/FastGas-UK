"use client";

import { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

const KEY = "sg_age_ack_v1";

/** First-visit 18+ / culinary-use acknowledgement. Real age verification happens at account and order level. */
export function AgeGate() {
  const [show, setShow] = useState(false);
  const [refused, setRefused] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!window.localStorage.getItem(KEY)) setShow(true);
  }, []);

  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="age-title">
      <div className="w-full max-w-md rounded-md bg-card p-6 text-center shadow-xl">
        <ShieldAlert className="mx-auto size-10 text-accent" aria-hidden />
        <h2 id="age-title" className="mt-3 font-serif text-2xl font-semibold">
          Are you 18 or over?
        </h2>
        {refused ? (
          <p className="mt-3 text-sm text-muted-foreground">Sorry — you must be 18 or over to use this site.</p>
        ) : (
          <>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              This site sells age-restricted culinary gas products. They are sold strictly for culinary and catering use and are not for inhalation.
              Age is verified again before any restricted order is dispatched.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => setRefused(true)}>
                I am under 18
              </Button>
              <Button
                onClick={() => {
                  window.localStorage.setItem(KEY, new Date().toISOString());
                  setShow(false);
                }}
              >
                I am 18 or over
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
