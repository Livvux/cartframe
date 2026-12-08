"use client"

import { createContext, createElement, useContext, type AnchorHTMLAttributes, type ReactNode } from "react"
import type { LinkLike } from "@/registry/cartframe/ui/product-card"

const LinkContext = createContext<LinkLike>("a")

/**
 * Supplies the router's link component (e.g. next/link) to client components. Server components cannot pass a
 * component across the server→client boundary as a prop, so set this once in a client providers file.
 */
export function LinkProvider({ link, children }: { link: LinkLike; children: ReactNode }) {
  return <LinkContext.Provider value={link}>{children}</LinkContext.Provider>
}

/** Renders the provided link component, or a plain <a> without a provider. Pass it as `linkAs` too. */
export function RouterLink(props: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "onClick"> & { href: string; onClick?: () => void }) {
  // createElement: the component comes from context and is stable, not created during render.
  return createElement(useContext(LinkContext), props)
}
