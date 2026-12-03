import { useState } from "react";

/* Replaces withLoading()/btnLoading(): shows a spinner on the named button for `ms`, then runs cb. */
export default function useLoading() {
  const [loading, setLoading] = useState(null);
  const withLoading = (key, cb, ms = 2400) => {
    setLoading(key);
    setTimeout(() => {
      try {
        cb();
      } finally {
        setLoading(null);
      }
    }, ms);
  };
  return [loading, withLoading];
}
