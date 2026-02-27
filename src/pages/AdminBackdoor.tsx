import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const AdminBackdoor = () => {
  const [status, setStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const runMigration = async () => {
    setLoading(true);
    setStatus("Migration function not available - use Supabase migrations instead");
    setLoading(false);
  };

  return (
    <div className="min-h-screen p-8 bg-muted/30">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Database Migration</CardTitle>
          <CardDescription>Run pending migrations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={runMigration} disabled={loading}>
            {loading ? "Running..." : "Run Migration"}
          </Button>
          {status && (
            <div className="p-4 bg-muted rounded-md">
              <pre className="text-sm">{status}</pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminBackdoor;


