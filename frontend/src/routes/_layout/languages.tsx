import { supportedConsoleLocale, t } from "@/i18n/locale"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { isAxiosError } from "axios"
import { type FormEvent, useState } from "react"
import { toast } from "sonner"

import {
  type LanguageCreate,
  type LanguagePublic,
  LanguagesService,
  type LanguageUpdate,
} from "@/client"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { languageKeys } from "@/services/translations"

export const Route = createFileRoute("/_layout/languages")({
  component: LanguagesPage,
  head: () => ({
    meta: [{ title: t("Language Management - Smart Heritage") }],
  }),
})

type Change =
  | { id?: undefined; body: LanguageCreate }
  | { id: string; body: LanguageUpdate }

const defaultHint = t(
  "Set another language as the default before deactivating this one.",
)

function errorMessage(error: unknown) {
  if (!isAxiosError<{ detail?: unknown }>(error) || !error.response) {
    return t("Check your connection and try again.")
  }
  switch (error.response.status) {
    case 400:
      return t("The default language must be active. {0}", defaultHint)
    case 401:
      return t("Your session has expired.")
    case 403:
      return t("You need administrator access to manage languages.")
    case 404:
      return t("The selected language could not be found.")
    case 409:
      return error.response.data?.detail === "Language code already exists"
        ? t("This language code is already in use.")
        : t("Review the language list and try again.")
    case 422:
      return t("Check the language code, name, and status.")
    default:
      return t("The server could not process your request. Please try again.")
  }
}

function LanguagesPage() {
  const queryClient = useQueryClient()
  const [editor, setEditor] = useState<LanguagePublic | "new" | null>(null)
  const [formError, setFormError] = useState("")
  const editing = editor === "new" ? null : editor
  const languages = useQuery({
    queryKey: [...languageKeys.all, "admin"],
    queryFn: async () =>
      (
        await LanguagesService.readLanguages({
          query: { include_inactive: true },
        })
      ).data.data,
  })

  const save = useMutation({
    mutationFn: async (change: Change) => {
      if (change.id === undefined) {
        await LanguagesService.createLanguage({ body: change.body })
      } else {
        await LanguagesService.updateLanguage({
          path: { language_id: change.id },
          body: change.body,
        })
      }
    },
    onSuccess: (_, change) =>
      toast.success(change.id ? t("Language updated.") : t("Language added.")),
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: async () => {
      setEditor(null)
      await queryClient.invalidateQueries({ queryKey: languageKeys.all })
    },
  })

  function openEditor(value: LanguagePublic | "new") {
    setFormError("")
    setEditor(value)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const code = (editing?.code ?? String(fields.get("code") ?? "")).trim()
    const name = String(fields.get("name") ?? "").trim()
    if (!code || code.length > 10 || !name || name.length > 100) {
      setFormError(
        t("Enter a code of 1–10 characters and a name of 1–100 characters."),
      )
      return
    }
    const active = editing?.is_default || fields.has("active")
    if (editing) {
      const body: LanguageUpdate = { name }
      if (active !== editing.is_active) body.is_active = active
      save.mutate({ id: editing.id, body })
    } else {
      save.mutate({ body: { code, name, is_active: active } })
    }
  }

  function makeDefault(language: LanguagePublic) {
    const message = supportedConsoleLocale(language.code)
      ? t(
          "Set {0} ({1}) as the default language?",
          language.name,
          language.code,
        )
      : t(
          "Set {0} as the content default? The admin console will use English until a translation is available.",
          language.name,
        )
    if (window.confirm(message)) {
      save.mutate({ id: language.id, body: { is_default: true } })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold tracking-tight">{t("Languages")} </h2>
        <Button disabled={save.isPending} onClick={() => openEditor("new")}>
          {t("Add language")}{" "}
        </Button>
      </div>
      {languages.isPending && <p role="status">{t("Loading languages…")}</p>}
      {languages.isError && (
        <div className="space-y-2" role="alert">
          <p>{errorMessage(languages.error)}</p>
          <Button variant="outline" onClick={() => void languages.refetch()}>
            {t("Retry")}{" "}
          </Button>
        </div>
      )}
      {languages.isSuccess &&
        (languages.data.length === 0 ? (
          <p>{t("No languages yet.")}</p>
        ) : (
          <Table aria-label={t("Languages")}>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Code")}</TableHead>
                <TableHead>{t("Name")}</TableHead>
                <TableHead>{t("Status")}</TableHead>
                <TableHead>{t("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {languages.data.map((language) => (
                <TableRow key={language.id}>
                  <TableCell>{language.code}</TableCell>
                  <TableCell className="font-medium">
                    {language.name}{" "}
                    {language.is_default && <Badge>{t("Default")}</Badge>}
                  </TableCell>
                  <TableCell>
                    {language.is_active ? t("Active") : t("Inactive")}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={save.isPending}
                        onClick={() => openEditor(language)}
                      >
                        {t("Edit")}{" "}
                      </Button>
                      <span
                        title={language.is_default ? defaultHint : undefined}
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={save.isPending || language.is_default}
                          onClick={() =>
                            save.mutate({
                              id: language.id,
                              body: { is_active: !language.is_active },
                            })
                          }
                        >
                          {language.is_active ? t("Deactivate") : t("Activate")}
                        </Button>
                      </span>
                      {language.is_active && !language.is_default && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={save.isPending}
                          onClick={() => makeDefault(language)}
                        >
                          {t("Set as default")}{" "}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ))}
      <Dialog
        open={editor !== null}
        onOpenChange={(open) => {
          if (!open && !save.isPending) setEditor(null)
        }}
      >
        <DialogContent aria-describedby={undefined} showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>
              {editing ? t("Edit language") : t("Add language")}
            </DialogTitle>
          </DialogHeader>
          <form
            key={editing?.id ?? "new"}
            className="space-y-4"
            onSubmit={submit}
          >
            <div className="space-y-2">
              <Label htmlFor="language-code">{t("Language code")}</Label>
              <Input
                id="language-code"
                name="code"
                defaultValue={editing?.code}
                readOnly={!!editing}
                required
                maxLength={10}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="language-name">{t("Language name")}</Label>
              <Input
                id="language-name"
                name="name"
                defaultValue={editing?.name}
                required
                maxLength={100}
              />
            </div>
            <Label title={editing?.is_default ? defaultHint : undefined}>
              <input
                type="checkbox"
                name="active"
                defaultChecked={editing?.is_active ?? true}
                disabled={editing?.is_default}
              />{" "}
              {t("Active")}{" "}
            </Label>
            {formError && (
              <p role="alert" className="text-sm text-destructive">
                {formError}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={save.isPending}
                onClick={() => setEditor(null)}
              >
                {t("Cancel")}{" "}
              </Button>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? t("Saving…") : t("Save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
