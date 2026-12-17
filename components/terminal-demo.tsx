"use client";

import { Terminal } from "@/components/ui/terminal";

export default function TerminalDemo() {
  return (
    <section className="w-full py-10 md:py-20">
      <Terminal
        username="ahmed@axon"
        commands={["kubectl get pods -n platform", "argocd app list", "terraform plan"]}
        outputs={{
          0: ["NAME                 READY   STATUS", "api-7d9f-x2k4p       1/1     Running", "worker-6bc7-8nq2m    1/1     Running"],
          1: ["NAME                 CLUSTER   STATUS", "platform-dev         in-cluster Synced"],
          2: ["Plan: 3 to add, 0 to change, 0 to destroy."],
        }}
        typingSpeed={45}
        delayBetweenCommands={1000}
        enableSound={false}
      />
    </section>
  );
}
