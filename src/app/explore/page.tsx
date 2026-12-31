import ExploreUsers from "@/components/page/explore/ExploreUsers";

const page = () => {
  return (
    <main className="mx-auto max-w-[600px] px-3 py-6 sm:px-4">
      <div className="rounded-lg border border-line bg-white p-5">
        <ExploreUsers heading="h1" />
      </div>
    </main>
  );
};

export default page;
