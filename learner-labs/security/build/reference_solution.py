"""Optional reference. Open only after attempting the starter."""


def allows(actor, action, record):
    actor_id = actor.get("id")
    role = actor.get("role")
    if not isinstance(actor_id, str) or not actor_id.strip() or role not in ("viewer", "editor"):
        return False
    if action == "view-summary":
        return record.get("visibility") == "public"
    return action == "edit-caption" and role == "editor" and (
        record.get("owner") == actor_id and record.get("state") == "draft"
    )


def audit_row(request_ref, action, approved, context):
    # The reference is app-issued and fictional; it is not taken from submitted free text.
    action = action if action in ("view-summary", "edit-caption") else "unsupported"
    return {"request_ref": request_ref, "action": action, "decision": "allow" if approved is True else "deny"}
