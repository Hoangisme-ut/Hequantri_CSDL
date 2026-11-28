import { AxiosError } from "axios"
import { t } from "@/i18n/locale"

type ApiDetail =
  | string
  | Array<{ loc?: Array<string | number>; msg?: string }>
  | undefined

export function toApiError(error: unknown, resource: string): Error {
  if (!(error instanceof AxiosError)) {
    return error instanceof Error
      ? error
      : new Error(t("{0} request failed.", resource))
  }

  const status = error.response?.status
  const detail = (error.response?.data as { detail?: ApiDetail } | undefined)
    ?.detail
  const message = Array.isArray(detail)
    ? detail
        .map((issue) => {
          const field = issue.loc?.slice(1).join(".")
          return [field, issue.msg].filter(Boolean).join(": ")
        })
        .filter(Boolean)
        .join("; ")
    : detail

  if (status === 401) {
    localStorage.removeItem("access_token")
    window.location.assign("/login")
    return new Error(t("Your session has expired. Please sign in again."))
  }
  if (status === 403) {
    return new Error(
      t("You do not have permission to manage {0}.", resource.toLowerCase()),
    )
  }
  if (status === 404) {
    return new Error(
      t(
        "{0} or a related record was not found. {1}",
        resource,
        message ?? "",
      ).trim(),
    )
  }
  if (status === 409) {
    return new Error(
      message || t("{0} conflicts with existing data.", resource),
    )
  }
  if (status === 422) {
    return new Error(
      message || t("Some {0} fields are invalid.", resource.toLowerCase()),
    )
  }
  if (status) {
    return new Error(
      t(
        "{0} request failed ({1}): {2}",
        resource,
        status,
        message ?? error.message,
      ),
    )
  }
  return new Error(
    t(
      "Cannot reach the {0} API. Check that the backend is running. {1}",
      resource,
      error.message,
    ),
  )
}

export async function unwrapApi<T>(
  request: Promise<{ data: T }>,
  resource: string,
): Promise<T> {
  try {
    return (await request).data
  } catch (error) {
    throw toApiError(error, resource)
  }
}
