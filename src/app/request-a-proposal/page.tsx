import type { Metadata } from "next";
import ProposalSurvey from "./_components/ProposalSurvey";

export const metadata: Metadata = {
  title: "Request a Proposal | Onyx Renders",
  description: "Tell us about your project in nine short steps. A named architect replies with a proposal, priced in your currency, within 24 hours.",
  alternates: { canonical: "/request-a-proposal/" },
};

export default function RequestAProposalPage() {
  return <ProposalSurvey />;
}
