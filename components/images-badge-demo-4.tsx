"use client";

import { ImagesBadge } from "@/components/ui/images-badge";

export default function ImagesBadgeDemoFour() {
  return (
    <div className="flex h-[10rem] w-full items-center justify-center">
      <ImagesBadge
        text="Gallery View"
        images={[
          "assets/gallery/01-sre-agent-platform.svg",
          "assets/gallery/02-eks-crud-api.svg",
          "assets/gallery/03-aws-platform-capstone.svg",
        ]}
        hoverSpread={35}
        hoverRotation={20}
        href="#p1"
      />
    </div>
  );
}
