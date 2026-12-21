-- Restore EXECUTE on is_conversation_participant for authenticated users so RLS
-- policies across chat tables evaluate without "permission denied for function".
-- PUBLIC and anon remain revoked; trigger functions remain revoked.
REVOKE EXECUTE ON FUNCTION public.is_conversation_participant(UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_conversation_participant(UUID, UUID) TO authenticated;
