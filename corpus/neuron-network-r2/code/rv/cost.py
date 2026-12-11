"""The charge of one query (DEV-PROTOCOL-R2 section 3): tau is A's CPU time of the verify call; a REFUSED query is
charged the cap C. Integer nanoseconds; no float."""

C_NS = 30 * 10**9


def charged_ns(cert, c_ns=C_NS):
    if cert["verdict"] == "REFUSED":
        return c_ns
    return cert["stats"]["cpu_ns"]
