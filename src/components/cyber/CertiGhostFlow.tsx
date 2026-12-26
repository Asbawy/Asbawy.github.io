import { MessageFlow, Widget } from "./Widget";

export function CertiGhostFlow() {
  return (
    <Widget
      title="How CertiGhost works"
      note="CVE-2026-54121. The attacker runs their own SMB and LDAP services before step 3."
    >
      <MessageFlow
        messages={[
          { from: "Attacker", to: "Domain Controller", text: "Create a machine account" },
          { from: "Domain Controller", to: "Attacker", text: "Machine account accepted" },
          {
            from: "Attacker",
            to: "Enterprise CA",
            text: "Ask for a certificate, with cdc = attacker and rmd = target DC",
          },
          {
            from: "Enterprise CA",
            to: "Attacker",
            text: "Connect over SMB/LSA. This starts the chase flow",
          },
          { from: "Enterprise CA", to: "Attacker", text: "Look up rmd over LDAP" },
          {
            from: "Attacker",
            to: "Enterprise CA",
            text: "Return the objectSid and dNSHostName of the DC",
            critical: "This is the bug: the CA trusts the chase reply.",
          },
          {
            from: "Enterprise CA",
            to: "Attacker",
            text: "Issue a certificate with the identity of the target DC",
          },
          { from: "Attacker", to: "Domain Controller", text: "PKINIT with the issued certificate" },
          {
            from: "Domain Controller",
            to: "Attacker",
            text: "Log the attacker in as the target DC",
          },
        ]}
        result="the attacker gets DC replication access."
      />
    </Widget>
  );
}
