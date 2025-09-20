import { useState } from "react";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AppLayout } from "@/components/layout/app-layout";
import { Badge } from "@/components/ui/badge";

const mockEvents = [
  { id: "1", title: "Project Kickoff", date: "2024-01-15", time: "10:00 AM", type: "meeting" },
  { id: "2", title: "Design Review", date: "2024-01-16", time: "2:00 PM", type: "review" },
  { id: "3", title: "Sprint Planning", date: "2024-01-18", time: "9:00 AM", type: "planning" },
  { id: "4", title: "Client Demo", date: "2024-01-20", time: "3:00 PM", type: "demo" },
];

export default function Calendar() {
  const [currentDate] = useState(new Date());

  const actions = (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1">
        <Button variant="outline" size="sm">
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <Button variant="outline" size="sm">
          Today
        </Button>
        <Button variant="outline" size="sm">
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
      <Button className="bg-gradient-primary hover:opacity-90">
        <Plus className="w-4 h-4 mr-2" />
        New Event
      </Button>
    </div>
  );

  return (
    <AppLayout
      title="Calendar"
      subtitle={currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
      actions={actions}
    >
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-3">
          <Card className="card-elevated p-6">
            <div className="grid grid-cols-7 gap-4 mb-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-4">
              {Array.from({ length: 35 }, (_, i) => (
                <div key={i} className="aspect-square border border-border rounded-lg p-2 hover:bg-muted/50 transition-colors cursor-pointer">
                  <span className="text-sm text-foreground">{((i % 31) + 1)}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Upcoming Events */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Upcoming Events</h3>
          {mockEvents.map((event) => (
            <Card key={event.id} className="card-elevated p-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-foreground">{event.title}</h4>
                  <Badge variant="secondary">{event.type}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{event.date}</p>
                <p className="text-sm text-muted-foreground">{event.time}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}