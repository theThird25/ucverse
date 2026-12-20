/** A separate Firebase app and persistence namespace keep local sessions isolated. */
export function emulatorSettings(project: string | undefined, host = "127.0.0.1") {
  if (project === undefined) return null;
  if (!/^demo-[a-z0-9-]{1,25}$/.test(project) || !["127.0.0.1", "10.0.2.2"].includes(host)) {
    throw new Error("Invalid local emulator configuration");
  }
  return {
    firebase: { projectId: project, apiKey: project, appId: project, authDomain: "localhost" },
    authUrl: "http://" + host + ":9099",
    apiUrl: "http://" + host + ":8080/api/v1",
    webUrl: "http://" + host + ":5173",
  };
}
