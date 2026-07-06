import Link from "next/link";
import { CalendarPlus, MessageCircle, Video, Send, WalletCards } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { clinicConfig, formatConsultationFee } from "@/config/clinic";

export function DoctorCard({ doctor }: { doctor: any }) {
  return (
    <Card className="glass-card overflow-hidden">
      <CardContent className="p-5">
        <div className="flex gap-4">
          <Avatar className="h-20 w-20 rounded-3xl">
            <AvatarImage src={doctor.avatar_url || ""} alt={doctor.name} />
            <AvatarFallback>{doctor.name?.slice(0, 2)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-black">{doctor.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{doctor.title}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(doctor.specialties || []).slice(0, 3).map((item: string) => <Badge key={item} variant="lavender">{item}</Badge>)}
            </div>
          </div>
        </div>
        <p className="mt-4 line-clamp-3 text-sm leading-7 text-muted-foreground">{doctor.bio}</p>
        {clinicConfig.booking.showPricing && doctor.show_pricing !== false ? (
          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-secondary/10 p-3 text-sm font-semibold text-primary">
            <WalletCards className="h-4 w-4" />
            تعرفه جلسه: {formatConsultationFee(doctor.consultation_fee_amount, doctor.consultation_fee_currency)}
          </div>
        ) : null}
        <div className="mt-5 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
          <span className="flex items-center justify-center gap-1 rounded-2xl bg-white/70 p-3 dark:bg-white/5"><MessageCircle className="h-4 w-4" /> WhatsApp</span>
          <span className="flex items-center justify-center gap-1 rounded-2xl bg-white/70 p-3 dark:bg-white/5"><Video className="h-4 w-4" /> Meet</span>
          <span className="flex items-center justify-center gap-1 rounded-2xl bg-white/70 p-3 dark:bg-white/5"><Send className="h-4 w-4" /> Bale</span>
        </div>
        <div className="mt-5 flex gap-2">
          <Button asChild className="flex-1">
            <Link href={`/book?doctor=${doctor.id}`}><CalendarPlus className="h-4 w-4" /> رزرو وقت</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/doctors/${doctor.slug}`}>پروفایل</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
