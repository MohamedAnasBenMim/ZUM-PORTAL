
import { Component, ChangeDetectorRef, OnInit, ViewChild } from '@angular/core';
import { CalendarOptions, DateSelectArg, EventClickArg, EventApi, EventInput  } from '@fullcalendar/core';
import interactionPlugin from '@fullcalendar/interaction';
import rrulePlugin from '@fullcalendar/rrule';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
// import { INITIAL_EVENTS, createEventId } from './event-utils';
import { routes } from 'src/app/core/helpers/routes/routes';
import { EventsService } from './services/events.service';
import { ModalService } from 'src/app/Common/commonservices/modal.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ToasterService } from 'src/app/core/services/toaster/toaster.service';
import { common } from 'src/app/Common/common';
import { AuthService } from '../../authentication/services/auth.service';
import { RRule } from 'rrule';
import { MeetingRoomService } from '../../meeting-rooms/services/meeting-room.service';

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss']
})
export class CalendarComponent implements OnInit {
  public routes = routes;
  country = 'India';
  image=common.profileImage
  calendarVisible = true;
  calendarOptions: CalendarOptions = {
    plugins: [
      interactionPlugin,
      dayGridPlugin,
      timeGridPlugin,
      listPlugin,
      rrulePlugin
    ],
    headerToolbar: {
      left: 'prev,next',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
    },
    eventDisplay:'block',
    
    initialView: 'dayGridMonth',
    // initialEvents: INITIAL_EVENTS, // alternatively, use the `events` setting to fetch from a feed
    weekends: true,
    selectable: true,
    selectMirror: true,
    dayMaxEvents:   1,
    height: '100vh',
    expandRows: true,
    
    eventClick: this.handleEventClick.bind(this),
    eventDrop: this.handleEventDrop.bind(this),
    eventResize: this.handleEventResize.bind(this),
    eventsSet: this.handleEvents.bind(this),
    /* you can update a remote database when these fire:
    eventAdd:
    eventChange:
    eventRemove:
    */
  };

  showTimePicker: Array<string> = [];
  startTime: Date = new Date();
  endTime: Date = new Date();
  today: Date = new Date();
  currentEvents: EventApi[] = [];
  eventForm!:FormGroup;
  editEventForm!:FormGroup;
  meetingRoomForm!:FormGroup;
  meetingRooms:any=[];

//  invalidDates:any=false;
  invalidStartDate:any=false;
  invalidEndDate:any=false;

  invalidHours:any=false;
  isBokkingSubmited=false;
  isEventSubmited=false;
  permissions:any=[];
  constructor(private changeDetector: ChangeDetectorRef,private eventService:EventsService,private toaster:ToasterService
             ,public model:ModalService , private formBuilder:FormBuilder,private datePipe: DatePipe,
              private authService:AuthService,private meetingRoomsService:MeetingRoomService) {

  }
  get f() { return this.eventForm.controls}
  get z() { return this.editEventForm.controls}
  get g() { return this.meetingRoomForm.controls}
  ngOnInit(): void {
    this.endTime.setHours(this.endTime.getHours()+1)
    this.eventForm=this.formBuilder.group({
      title:['',[Validators.required]],
      description:['',[Validators.required]],
      start_day:['',[Validators.required]],
      end_day:['',[Validators.required]],
      start_time:[this.formatTime(this.startTime),[Validators.required]],
      end_time:[this.formatTime(this.endTime),[Validators.required]]
    })

    this.editEventForm=this.formBuilder.group({
      id:['',[Validators.required]],
      title:['',[Validators.required]],
      description:['',[Validators.required]]
    })

    this.meetingRoomForm=this.formBuilder.group({
      room:['',[Validators.required]],
      date:['',[Validators.required]],
      purpose:['',[Validators.required]],
    })
    this.getEvents();
    this.getRooms();
    this.permissions=this.authService.getUser().permissions;
  }

  ngOnChange(event:any){
    this.editEventForm.patchValue({
      id:event.id,
      title:event.title,
      description:event.extendedProps.description
    })
  }
  handleCalendarToggle() {
    this.calendarVisible = !this.calendarVisible;
  }

  handleWeekendsToggle() {
    const { calendarOptions } = this;
    calendarOptions.weekends = !calendarOptions.weekends;
  }


  handleEventClick(clickInfo: EventClickArg) {
    if(this.canEditEvent(clickInfo)){
    this.ngOnChange(clickInfo.event)
    this.model.openModel('event-modal')
    }
    else{
        this.toaster.typeInfo('You do not have permission to edit this event', 'Error');
      }
  }

  handleEventDrop(eventDropInfo: any) {
    
    if(this.canEditEvent(eventDropInfo)){
    const updatedEvent = {
      id: eventDropInfo.event.id,
      start: this.model.formatDate(eventDropInfo.event.start),
      end:this.model.formatDate( eventDropInfo.event.end),
      start_hour:this.formatTimeSubmit(eventDropInfo.event.start),
      end_hour:this.formatTimeSubmit(eventDropInfo.event.end)
    };
     this.eventService.dragAndDropEvent(updatedEvent).subscribe();
  }
  else{
      eventDropInfo.revert();
      this.toaster.typeInfo('You do not have permission to edit this event', 'Error');
    }
  }


  handleEventResize(eventResizeInfo: any) {
    if(this.canEditEvent(eventResizeInfo)){
    const updatedEvent = {
      id: eventResizeInfo.event.id,
      start: this.model.formatDate(eventResizeInfo.event.start),
      end: this.model.formatDate(eventResizeInfo.event.end),
      start_hour:this.formatTimeSubmit(eventResizeInfo.event.start),
      end_hour:this.formatTimeSubmit(eventResizeInfo.event.end)
    };
    this.eventService.dragAndDropEvent(updatedEvent).subscribe();

  }
  else{
    eventResizeInfo.revert();
      this.toaster.typeInfo('You do not have permission to edit this event', 'Info');
    }
  }

  handleEvents(events: EventApi[]) {
    this.currentEvents = events;
    this.changeDetector.detectChanges();
  }

  toggleTimePcker(value: string): void {
    if (this.showTimePicker[0] !== value) {
      this.showTimePicker[0] = value;
    } else {
      this.showTimePicker = [];
    }
  }
  formatTime(date: any): any {
    const selectedDate: Date = new Date(date);
    return this.datePipe.transform(selectedDate, 'h:mm a');
  }
  formatTimeSubmit(date: any): any {
    const selectedDate: Date = new Date(date);
    return this.datePipe.transform(selectedDate, 'HH:mm:00');
  }

  getEvents() {
    this.eventService.getEvents().subscribe((events: EventInput[]) => {
      const expandedEvents: EventInput[] = [];
  
      console.log(events);
      events.forEach((event: any) => {
        
        const startDate = new Date(event.start);
        const endDate = new Date(event.end);
  
        // If start and end are different, split into single-day events
        if (event.start && event.end && startDate < endDate) {
          const current = new Date(startDate);
          const currentEnd = new Date(startDate);
          currentEnd.setHours(endDate.getHours(),endDate.getMinutes())
  
          while (current <= endDate) {
            const isoDate = current.toISOString()
            const isoDate2 = currentEnd.toISOString();

            expandedEvents.push({
              id: event.id,
              title: event.title+" "+event.user.firstname+" "+event.user.lastname,
              start: isoDate,
              end: isoDate2,
              description: event.description,
              user: event.user,
              editable: event.editable !== false,
              extendedProps: {
                editable: event.editable !== false,
              },
            });
  
            current.setDate(current.getDate() + 1);
            currentEnd.setDate(currentEnd.getDate() + 1);

          }
        } else {
          // Normal case (either same start and end or only one date)
          expandedEvents.push({
            id: event.id,
            title: event.title,
            start: event.start,
            end: event.end,
            description: event.description,
            user: event.user,
            rrule: event.recur ? { freq: RRule.YEARLY, dtstart: event.start} : undefined,
            editable: event.editable !== false,
            extendedProps: {
              editable: event.editable !== false,
            },
          });
        }
      });
  
      this.calendarOptions.events = expandedEvents;
    });
  }

  addEvent(){
    this.isEventSubmited=true;
    this.triggerDatesAndHours();

    if(this.invalidStartDate || this.invalidEndDate || this.invalidHours){
      return
    }
    if(this.eventForm.valid && this.eventForm.value.start_day<=this.eventForm.value.end_day && this.startTime<=this.endTime){
      let start_day=this.model.formatDate(this.eventForm.value.start_day)
      let end_day=this.model.formatDate(this.eventForm.value.end_day)
      const formData = new FormData()
      formData.append('start_day', start_day)
      formData.append('end_day', end_day)
      formData.append('title', this.eventForm.value.title)
      formData.append('description', this.eventForm.value.description)
      formData.append('start_hour', this.formatTimeSubmit(this.startTime))
      formData.append('end_hour', this.formatTimeSubmit(this.endTime))

      this.eventService.addEvent(formData).subscribe((res)=>{
        this.getEvents();
        this.toaster.typeSuccess("Event added","Success")
        this.model.closeModel('add_event');
        this.resetForm()
      },
    (error)=>{
      this.model.closeModel('add_event');
      this.resetForm()
    })
    }
    
  }
  deleteEvent(){
    this.eventService.delete(this.editEventForm.value).subscribe((res)=>{
      this.getEvents();
      this.changeDetector.detectChanges();
      this.toaster.typeSuccess("Event deleted","Success")
      this.model.closeModel('delete_event')
    },
  (error)=>{
      this.model.closeModel('delete_event')
  })
  }

  editEvent(){
    this.isEventSubmited=true;
    if (this.editEventForm.valid){
      this.eventService.editEventDetails(this.editEventForm.value).subscribe((res)=>{
        this.getEvents();
        this.toaster.typeSuccess("Event edited","Success")
        this.isEventSubmited=false;
        this.model.closeModel('edit_event');
      },
    (error)=>{
      this.model.closeModel('edit_event');
    })
    }
  }

   canEditEvent(event: any): boolean {
    return ((event.event.extendedProps.user?.id === this.authService.getUser().id &&
    event.event.extendedProps.editable !== false))
  }

  //            Meeting Rooms            //
  getRooms(){
    this.meetingRoomsService.getMeetingRooms().subscribe((res)=>{
      this.meetingRooms=res;
      this.meetingRoomForm.patchValue({
        room:res[0].id
      })
    })
  }
  bookMeetingRoom(){
    this.isBokkingSubmited=true;
    if(this.startTime>this.endTime){
      this.invalidHours=true
      return
    }
    if(this.meetingRoomForm.valid){

      let date=this.model.formatDate(this.meetingRoomForm.value.date)
      const formData = new FormData()
      formData.append('date', date)
      formData.append('room', this.meetingRoomForm.value.room)
      formData.append('purpose', this.meetingRoomForm.value.purpose)
      formData.append('reservation_start', this.formatTimeSubmit(this.startTime))
      formData.append('reservation_end', this.formatTimeSubmit(this.endTime))
      
      this.meetingRoomsService.bookMeetingRoom(formData).subscribe((res)=>{
        this.toaster.typeSuccess("Booking with success wait for aprove","Sucess")
        this.model.closeModel('book')
        this.resetForm()
      },
    (error)=>{
      this.model.closeModel('book')
      this.resetForm()
    })

    }
  }

  resetForm(){
    this.isBokkingSubmited=false;
    this.isEventSubmited=false;
    this.invalidEndDate=false;
    this.invalidStartDate=false;
    this.invalidHours=false;

    this.eventForm.patchValue({
      title:'',
      description:'',
      start_day:'',
      end_day:'',
      
    })
    

    this.meetingRoomForm.patchValue({
      room:this.meetingRooms[0].id,
      date:'',
      purpose:''
    })
  }

  triggerDatesAndHours(){
    console.log("aaa");
    
    const startDay = new Date(this.eventForm.value.start_day);
    const endDay = new Date(this.eventForm.value.end_day);

    this.invalidStartDate =(!startDay || isNaN(startDay.getTime()) || (endDay && startDay > endDay));
    this.invalidEndDate=(!endDay || isNaN(endDay.getTime()) || (endDay && startDay > endDay));
    this.invalidHours=(this.startTime>this.endTime);
  }
}
