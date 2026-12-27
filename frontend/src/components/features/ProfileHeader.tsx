import type { ReactNode } from "react";
import BlankProfile from "../../assets/blank_profile.webp";
import type { UserProfile } from "../../types/api";

interface ProfileHeaderProps {
  profile?: UserProfile | null;
  action?: ReactNode;
}

export default function ProfileHeader({ profile, action }: ProfileHeaderProps) {
  return (
    <section className="mx-auto flex w-full max-w-[1080px] flex-col gap-4 sm:flex-row">
      <img
        className="aspect-square h-fit w-24 rounded-full object-cover"
        src={profile?.image || BlankProfile}
        alt={profile ? `Foto profil ${profile.fullName}` : "Foto profil"}
      />
      <div className="flex flex-col justify-center gap-2">
        <h1 className="text-xl font-bold">{profile?.fullName || "....."}</h1>
        {profile?.website && (
          <a
            className="text-accent-1 font-medium italic underline"
            href={profile.website}
            target="_blank"
            rel="noopener noreferrer"
          >
            {profile.website}
          </a>
        )}
        {profile?.bio && <p>{profile.bio}</p>}
      </div>
      {action}
    </section>
  );
}
