import { LinkButton } from "@/components/shared/link-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Not allowed" };

export default function UnauthorizedPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>You do not have access</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-muted-foreground">
        <p>
          This area is limited to a super admin. Your role was checked on the server.
        </p>
        <LinkButton href="/admin" variant="outline">
          Back to staff home
        </LinkButton>
      </CardContent>
    </Card>
  );
}
