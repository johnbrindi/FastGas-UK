"use client";

import { createContext, startTransition, useActionState, useContext, type ComponentProps, type FormEvent } from "react";

const PendingContext = createContext(false);
export const useFormPending = () => useContext(PendingContext);

/**
 * Like useActionState, but submits via onSubmit so React does NOT auto-reset the form afterwards.
 * This keeps what the user typed when the server returns validation errors.
 */
export function useFormActionState<S>(action: (state: Awaited<S>, fd: FormData) => S | Promise<S>, initial: Awaited<S>) {
  const [state, dispatch, pending] = useActionState(action, initial);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    startTransition(() => dispatch(fd));
  };
  return [state, onSubmit, pending] as const;
}

export function StatefulForm({ pending, ...props }: ComponentProps<"form"> & { pending: boolean }) {
  return (
    <PendingContext.Provider value={pending}>
      <form aria-busy={pending} {...props} />
    </PendingContext.Provider>
  );
}
