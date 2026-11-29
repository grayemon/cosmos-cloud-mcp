PUSH NOTES (2026-11-29):
- SDK wrapper complete (official SDK: createClient); namespace tools mapped
- Real endpoint verified: getStatus PASS, docker.list PASS, logs PASS (omniroute), create_service PASS (empty response handled)
- Server-side blockers documented: manage/start 405 (endpoint activation/format); manage/update 405; uploadImage requires multipart/form-data; deploy_app requires pre-existing service for start; delete_service 200 with empty response
- No new comments in code; no hidden errors; mock plumbing verified; build passes
