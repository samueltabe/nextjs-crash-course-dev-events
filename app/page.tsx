import ExploreBtn from "@/app/components/ExploreBtn";
import EventsCard from "@/components/EventsCard";
import { events } from "@/lib/constants";

const Page = () => {
    return (
        <section>
            <h1 className="text-center">The Hub for Every Dev <br/> You can't miss!</h1>
            <p className="text-center mt-5">Hackathons, Meet up and conferences all in one place!</p>

            <ExploreBtn />

            <div className="mt-20 space-y-7">
                <h3>Feature</h3>
                <ul className="events">
                    {events.map((event) => (
                        <li key={event.title}>
                           <EventsCard {...event} />
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
export default Page
