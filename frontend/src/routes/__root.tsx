import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { useQuery } from "@tanstack/react-query"
import { useEffect } from "react"
import { syncConsoleLocale } from "@/i18n/locale"
import { languageKeys, translationsService } from "@/services/translations"
import {
  createRootRoute,
  HeadContent,
  Outlet,
  useRouterState,
} from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools"

import ErrorComponent from "@/components/Common/ErrorComponent"
import NotFound from "@/components/Common/NotFound"

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: () => <NotFound />,
  errorComponent: ErrorComponent,
})

function RootComponent() {
  const { data: languages } = useQuery({
    queryKey: languageKeys.active(),
    queryFn: translationsService.languages,
    retry: false,
  })
  const defaultCode = languages?.find((language) => language.is_default)?.code
  useEffect(() => {
    if (defaultCode) syncConsoleLocale(defaultCode)
  }, [defaultCode])
  const isResetPasswordRoute = useRouterState({
    select: (state) => state.location.pathname === "/reset-password",
  })

  return (
    <>
      <HeadContent />
      <Outlet />
      {!isResetPasswordRoute && (
        <>
          <TanStackRouterDevtools position="bottom-right" />
          <ReactQueryDevtools initialIsOpen={false} />
        </>
      )}
    </>
  )
}
