import Application from './Application';

// Props declared here rather than imported from the generated .next/types folder, so type checks
// don't depend on whether (or how) a dev server or build has populated .next.
interface Props {
  params: Promise<{ jobtitle: string }>
}

const page = async ({ params }: Props) => {
  const jobTitle = (await params).jobtitle;

  return <Application jobTitle={jobTitle} />;
};

export default page;
