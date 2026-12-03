import { useState } from "react";

// pending / data / error state, shared by every form that calls the API
export function useRequest<A, T>(request: (arg: A) => Promise<T>) {
  const [state, setState] = useState<{ pending: boolean; data?: T; error?: string }>({
    pending: false,
  });

  async function run(arg: A) {
    setState({ pending: true });
    try {
      setState({ pending: false, data: await request(arg) });
    } catch (error) {
      setState({ pending: false, error: (error as Error).message });
    }
  }

  return { ...state, run };
}
