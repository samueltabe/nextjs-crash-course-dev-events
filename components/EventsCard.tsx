import Link from "next/link";
import Image from "next/image";


interface Props{
    title:string,
    image:string,
    slug:string,
    location:string,
    date:string,
    time:string,
}

const EventsCard = ({title, image, slug, time, location, date}: Props) => {
    return (
        <Link href={`/events/${slug}`} id="events-card">
            <Image src={image} alt={title} width={410} height={300} className="poster" />
            <div className="flex flex-row gap-2 text-xs mt-2 text-gray-400">
                <Image src="/icons/pin.svg" alt="location" width={14} height={14} />
                <p>{location}</p>
            </div>
            <p className="title mt-3 text-xl">{title}</p>
            <div className="flex flex-row gap-2 mt-2">
                <div className="flex flex-row gap-1 text-xs text-gray-400">
                    <Image src="/icons/calendar.svg" alt="date" width={14} height={14} />
                    <p>{date}</p>
                </div>
                <div className="flex flex-row gap-1 text-xs text-gray-400">
                    <Image src="/icons/clock.svg" alt="time" width={14} height={14} />
                    <p>{time}</p>
                </div>
            </div>
        </Link>
    )
}
export default EventsCard


