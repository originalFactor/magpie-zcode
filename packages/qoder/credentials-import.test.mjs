import { expect, test } from "bun:test"
import { QoderAuthPlugin, QoderCNAuthPlugin } from "./index.mjs"

const fixture = () => JSON.stringify({
  format: "agent2api-account",
  edition: "qoder",
  mode: "cn",
  accessToken: "dt-access-token",
  expiresAt: 1799240953000,
  machineId: "1acd9e6f-439d-453b-94c0-73e6dd59f8e2",
  name: "sample-account",
  pluginPublic: { uid: "user-1", userId: "user-1" },
  pluginSecret: {
    accessToken: "dt-access-token",
    machineId: "1acd9e6f-439d-453b-94c0-73e6dd59f8e2",
    mode: "cn",
    provider: "qoder",
    refreshToken: "drt-refresh|user-1|machine-1",
    userId: "user-1",
  },
})

test("imports Qoder CN agent2api credentials as a renewable device-chat account", async () => {
  const hooks = await QoderCNAuthPlugin({ client: {} })
  const method = hooks.auth.methods.find((m) => m.label === "Import Qoder CN Credentials JSON")
  const flow = method.authorize({ account: fixture() })
  expect(flow.method).toBe("auto")
  const got = await flow.callback()
  expect(got.type).toBe("success")
  expect(got.access).toBe("dt-access-token")
  expect(got.refresh).toBe("drt-refresh|user-1|machine-1")
  expect(got.deviceToken).toBe(got.access)
  expect(got.deviceRefresh).toBe(got.refresh)
  expect(got.deviceChat).toBe(true)
  expect(got.uid).toBe("user-1")
  expect(got.machineId).toBe("1acd9e6f-439d-453b-94c0-73e6dd59f8e2")
})

test("does not import a Qoder CN Credentials export into Qoder Global", async () => {
  const hooks = await QoderAuthPlugin({ client: {} })
  const method = hooks.auth.methods.find((m) => m.label === "Import Qoder Credentials JSON")
  expect(method.authorize({ account: fixture() })).toEqual({ type: "failed", error: "this is a Qoder CN account; import it with Qoder CN" })
})
