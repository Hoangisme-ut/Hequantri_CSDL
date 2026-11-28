import { test as setup } from "@playwright/test"
import { firstSuperuser, firstSuperuserPassword } from "./config.ts"
import { ensureDefaultLanguage } from "./utils/privateApi.ts"

const authFile = "playwright/.auth/user.json"

setup("authenticate", async ({ page }) => {
  console.log("Admin email configured:", Boolean(firstSuperuser))
  console.log("Admin password configured:", Boolean(firstSuperuserPassword))
  await ensureDefaultLanguage("en")
  await page.goto("/login")
  await page.getByTestId("email-input").fill(firstSuperuser)
  await page.getByTestId("password-input").fill(firstSuperuserPassword)
  await page.getByRole("button", { name: "Sign In" }).click()
  await page.waitForURL("/")
  await page.context().storageState({ path: authFile })
})
