import type { useSharedMdxComponents } from "@/components/cyber/SharedMdxComponents";

/** Props every compiled article accepts. */
export type MdxProps = { components?: ReturnType<typeof useSharedMdxComponents> };
