# Chat Module Audit — Sonimo

Date: 2026-05-07

This document contains the end-to-end audit of the chat/chats module (backend + frontend) and the exact findings, prioritized by severity, with file/line references for breakpoints and fixes.

## Summary
- Performed a full review of backend chats module, database models, WebSocket gateway, and frontend socket + Redux flows.
- Major blockers found: a syntax/structural issue in the backend service preventing compilation; missing controller->service method; broken realtime room-join flow; reaction logic incomplete; reducer crash risk.

## Critical Findings
1. Backend service syntax/parse error (module will not compile). See: [backend/src/modules/chats/chats.service.ts](backend/src/modules/chats/chats.service.ts#L271)
2. Controller calls missing service method `getAllUsers`. Call site: [backend/src/modules/chats/chats.controller.ts](backend/src/modules/chats/chats.controller.ts#L41). The service file contains no `getAllUsers` implementation.
3. sendMessage conflates `receiverId` as either conversationId or userId causing wrong routing when IDs collide. Backend logic: [backend/src/modules/chats/chats.service.ts#L125](backend/src/modules/chats/chats.service.ts#L125) and [backend/src/modules/chats/chats.service.ts#L134](backend/src/modules/chats/chats.service.ts#L134). Frontend sends contact id as `receiverId`: [frontend/src/pages/chats.jsx#L114](frontend/src/pages/chats.jsx#L114).
4. Missing participant authorization when sending to a conversation id (possible unauthorized writes). Check: [backend/src/modules/chats/chats.service.ts#L134](backend/src/modules/chats/chats.service.ts#L134).
5. messages_seen handling in frontend reducer accesses an undefined `status` variable causing runtime errors when the socket emits seen events. Reducer location: [frontend/src/store/slices/chatSlice.js#L85](frontend/src/store/slices/chatSlice.js#L85).
6. Real-time flows (typing, seen, reactions) rely on room-level emits but frontend never issues `join_conversation`, so room-targeted emits will not reach clients. Frontend helper exists but is unused: [frontend/src/services/socket.js#L57](frontend/src/services/socket.js#L57). Gateway expects join: [backend/src/modules/chats/chats.gateway.ts#L49](backend/src/modules/chats/chats.gateway.ts#L49). Emissions use room names: [backend/src/modules/chats/chats.service.ts#L238](backend/src/modules/chats/chats.service.ts#L238) and [backend/src/modules/chats/chats.service.ts#L267](backend/src/modules/chats/chats.service.ts#L267).

## High Findings
1. Reaction update logic does nothing when user changes an existing reaction (empty else branch). See: [backend/src/modules/chats/chats.service.ts#L255](backend/src/modules/chats/chats.service.ts#L255).
2. Message reactions are not eagerly loaded with history → reactions disappear on refresh unless delta socket event is received. History fetch: [backend/src/modules/chats/chats.service.ts#L206](backend/src/modules/chats/chats.service.ts#L206). UI expects reactions inside message objects: [frontend/src/components/MessageItem.jsx#L76](frontend/src/components/MessageItem.jsx#L76).
3. New conversation first-message flow may not add conversation to sidebar (empty handling branch in reducer). See: [frontend/src/store/slices/chatSlice.js#L111](frontend/src/store/slices/chatSlice.js#L111).
4. Preview message label mismatch: backend sets previews to emoji-labeled strings (e.g., '🖼️ Photo' or '📄 Document') while frontend checks `photo`/`document` tokens, causing inconsistent UI. Producer: [backend/src/modules/chats/chats.service.ts#L158](backend/src/modules/chats/chats.service.ts#L158). Consumer: [frontend/src/pages/chats.jsx#L299](frontend/src/pages/chats.jsx#L299).
5. Nested DB transactions: createConversation is called inside sendMessage transaction; createConversation starts its own transaction which risks inconsistent nesting semantics depending on Sequelize config. See: [backend/src/modules/chats/chats.service.ts#L84](backend/src/modules/chats/chats.service.ts#L84) and [backend/src/modules/chats/chats.service.ts#L131](backend/src/modules/chats/chats.service.ts#L131).

## Not Working / Wrong Flow Summary
- Typing indicator, seen ticks, reaction updates — unreliable because clients do not join conversation rooms, so room-targeted emits have no listeners.
- Sending may target wrong conversation when conversation ids overlap with user ids.
- Frontend reducer may crash on messages_seen socket events due to undefined variable use.
- Reactions are not persisted/returned consistently with message history.

## Exact Breakpoints To Set (for debugging)
1. Verify receiver/conversation selection: [backend/src/modules/chats/chats.service.ts#L134](backend/src/modules/chats/chats.service.ts#L134).
2. Participant unread update: [backend/src/modules/chats/chats.service.ts#L173](backend/src/modules/chats/chats.service.ts#L173).
3. Gateway join handler: [backend/src/modules/chats/chats.gateway.ts#L49](backend/src/modules/chats/chats.gateway.ts#L49).
4. messages_seen emit point: [backend/src/modules/chats/chats.service.ts#L238](backend/src/modules/chats/chats.service.ts#L238).
5. message_reaction_changed emit point: [backend/src/modules/chats/chats.service.ts#L267](backend/src/modules/chats/chats.service.ts#L267).
6. Reducer messages_seen handler to catch undefined `status`: [frontend/src/store/slices/chatSlice.js#L85](frontend/src/store/slices/chatSlice.js#L85).
7. Frontend click path that sets active conversation & decides receiverId: [frontend/src/pages/chats.jsx#L232](frontend/src/pages/chats.jsx#L232) and [frontend/src/pages/chats.jsx#L114](frontend/src/pages/chats.jsx#L114).

## Recommended Immediate Fixes (short)
1. Fix parse error in `chats.service.ts` (close missing braces and verify file ends). This will make the backend buildable.
2. Implement `getAllUsers(userId)` in chatsService or remove controller call.
3. Change sendMessage API to accept explicit { conversationId?: number, receiverId?: number } to avoid id collisions; validate participant membership when sending to an existing conversation.
4. Ensure clients join conversation rooms on conversation open. Call `joinConversation(conversationId)` from the chats page when a conversation becomes active (use the helper at [frontend/src/services/socket.js](frontend/src/services/socket.js#L57)).
5. Fix reducer `updateMessagesStatus` to use the incoming payload `status` value and guard when undefined. See: [frontend/src/store/slices/chatSlice.js#L85](frontend/src/store/slices/chatSlice.js#L85).
6. Complete reaction-change logic: replace existing reaction emoji or create/delete as required and emit full reactions array.

## Next Steps I can do for you
1. Patch the backend parse error and implement missing `getAllUsers` (I can apply the changes and run `npm run start:dev`).
2. Update frontend to call `joinConversation` when opening a conversation and fix the reducer crash.

---
File created by automated code audit tool.
