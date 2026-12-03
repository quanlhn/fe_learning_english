import { LEARNER_SESSION_KEY } from '../../core/auth/learner-session.service';
import { LearningManagement } from '../../data/management/learning-management';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AppConfig } from '../../core/config/app.config';
import { LearnerSession } from '../../core/auth/learner-session.service';
import { AdminGuard } from '../../core/guards/admin.guard';
import { ServiceInterceptor } from '../../core/interceptors/service.interceptor';
import { AdminManagement } from '../../data/management/admin-management';
import { AdminTemplate, VocabularyWord, AdminDraft } from '../../common/models/admin-authoring.model';
import { Area, Authentication, QuestionType } from '../../common/models/learning-api.model';
import { newEditor, buildQuestion, loadEditor, applyVocabulary } from './question-builder';
import { AdminQuestionEditorComponent } from './question-editor.component';
import { PublishedAudioComponent } from '../../lib/components/learner/published-audio.component';
const specifications: [string,Area,QuestionType][] = [
    ['VOCAB_EN_VI','VOCABULARY','SINGLE_CHOICE'],['VOCAB_VI_EN','VOCABULARY','SINGLE_CHOICE'],['VOCAB_ASSEMBLY','VOCABULARY','WORD_ASSEMBLY'],['VOCAB_CLOZE','VOCABULARY','TEXT_INPUT'],
    ['GRAMMAR_CHOICE','GRAMMAR','SINGLE_CHOICE'],['GRAMMAR_CLOZE','GRAMMAR','TEXT_INPUT'],['GRAMMAR_ORDER','GRAMMAR','SENTENCE_ORDER'],['GRAMMAR_CORRECTION','GRAMMAR','ERROR_CORRECTION'],
    ['PRONUNCIATION_CHOICE','PRONUNCIATION','SINGLE_CHOICE'],['PRONUNCIATION_SHADOWING','PRONUNCIATION','SELF_RECORDING'],['READING_CHOICE','READING','SINGLE_CHOICE'],['READING_EVIDENCE','READING','READING_EVIDENCE'],['READING_TEXT','READING','TEXT_INPUT'],['LISTENING_CHOICE','LISTENING','SINGLE_CHOICE'],['LISTENING_CLOZE','LISTENING','TEXT_INPUT']
];
const templates: AdminTemplate[] = specifications.map(([key,area,type])=>({key,area,type,title:key,instruction:'Choose the answer.',help:'Help'}));
const word: VocabularyWord = { senseId:'sense',entryId:'entry',term:'decision',meaning:'quyết định',partOfSpeech:'noun',ipa:'/dɪˈsɪʒən/',reviewStatus:'DRAFT' };
const auth: Authentication = { account:{id:'admin',email:'admin@example.test',defaultLevel:null,areaLevels:{},effectiveLevels:{},levelConfigured:false,roles:['ADMIN','LEARNER']},accessToken:'test-token',tokenType:'Bearer',expiresIn:3600,expiresAt:'2099-01-01T00:00:00Z',nextStep:'SELECT_LEVEL' };

describe('Administrator access',()=>{
    beforeEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    afterEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    beforeEach(()=>TestBed.configureTestingModule({providers:[provideRouter([])]}));
    it('requires login, denies learners and allows admins without learner level setup',()=>{
        const session=TestBed.inject(LearnerSession), guard=TestBed.inject(AdminGuard), router=TestBed.inject(Router);
        const route={} as ActivatedRouteSnapshot,state={url:'/admin/questions'} as RouterStateSnapshot;
        expect(router.serializeUrl(guard.canActivate(route,state) as ReturnType<Router['createUrlTree']>)).toContain('/auth/login');
        session.establish({...auth,account:{...auth.account,roles:['LEARNER']}});
        expect(router.serializeUrl(guard.canActivate(route,state) as ReturnType<Router['createUrlTree']>)).toBe('/today');
        session.establish(auth);expect(guard.canActivate(route,state)).toBeTrue();session.clear();expect(session.isAdmin).toBeFalse();
    });
});

describe('Guided question templates',()=>{
    beforeEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    afterEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    for(const template of templates) {
        it(`builds a complete guided form for ${template.key}`,()=>{
            const state=newEditor(template);Object.assign(state,{title:'A cat',knowledgeTitle:'Cats',text:'Choose a cat.',context:'A cat sleeps. It is quiet.',options:['Cat','Dog'],answers:'cat',sentence:'She has already left.',alternateSentences:'She already has left.',errorParts:['She','go','home.'],errorIndex:1,evidence:['A cat sleeps.','It is quiet.'],explanation:'A cat is correct.',transcript:'A cat sleeps.',mediaId:'11111111-1111-4111-8111-111111111111',segments:[{startMs:0,endMs:1000,text:'A cat sleeps.',focusNote:''}]});
            const content=buildQuestion(template,state);expect(content.area).toBe(template.area);expect(content.definition.type).toBe(template.type);
            if(template.type==='SELF_RECORDING') expect(content.definition.rules).toBeNull();
            if(template.area==='LISTENING') expect(content.definition.transcript).toBe('A cat sleeps.');
            if(template.type==='READING_EVIDENCE') expect(content.definition.rules?.correctEvidenceIds).toEqual(['s1']);
            if(template.type==='SENTENCE_ORDER') { expect(content.definition.rules?.acceptedOrders.length).toBe(2);expect(content.definition.prompt.tiles.map(tile=>tile.id)).not.toEqual(content.definition.rules!.acceptedOrders[0]); }
            expect(buildQuestion(template,loadEditor(content)).definition.type).toBe(content.definition.type);
        });
    }
    it('permits an incomplete private draft but blocks submission until it is complete',()=>{
        const template=templates[0],state=newEditor(template);expect(()=>buildQuestion(template,state,false)).not.toThrow();expect(()=>buildQuestion(template,state)).toThrow();
    });
    it('prefills English/Vietnamese directions and excludes duplicate distractors',()=>{
        const alternatives=[{...word,senseId:'other',term:'choice',meaning:'lựa chọn'},{...word,senseId:'duplicate',term:'option',meaning:'lựa chọn'},{...word,senseId:'same',term:'decision',meaning:'nghĩa khác'}];
        const state=applyVocabulary(templates[0],newEditor(templates[0]),word,alternatives);
        expect(state.text).toBe('decision');expect(state.options.slice(0,2)).toEqual(['quyết định','lựa chọn']);expect(state.options.filter(option=>option==='lựa chọn').length).toBe(1);
        const reverse=applyVocabulary(templates[1],newEditor(templates[1]),word,alternatives);expect(reverse.text).toBe('quyết định');expect(reverse.options[0]).toBe('decision');
    });
    it('does not merge grammar review knowledge with vocabulary when searching a word',()=>{
        const template=templates.find(item=>item.key==='GRAMMAR_CHOICE')!,state=newEditor(template);state.knowledgeTitle='Present perfect';
        const filled=applyVocabulary(template,state,word,[]);expect(filled.knowledgeKey).toBe(state.knowledgeKey);expect(filled.knowledgeTitle).toBe('Present perfect');
    });
    it('rejects an alternative ordering that drops or invents words',()=>{
        const template=templates.find(item=>item.type==='SENTENCE_ORDER')!,state=newEditor(template);
        Object.assign(state,{title:'Order',knowledgeTitle:'Order',text:'Order these words.',sentence:'She has left.',alternateSentences:'She left.',explanation:'Explanation'});
        expect(()=>buildQuestion(template,state)).toThrowError(/dùng đúng|thiếu từ/);
    });
});

describe('Administrator API and private media',()=>{
    beforeEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    afterEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    beforeEach(()=>{TestBed.configureTestingModule({providers:[provideRouter([]),provideHttpClient(withInterceptorsFromDi()),provideHttpClientTesting(),{provide:AppConfig,useValue:{getDomain:()=> 'https://api.example.test'}},{provide:HTTP_INTERCEPTORS,useClass:ServiceInterceptor,multi:true}]});TestBed.inject(LearnerSession).establish(auth);});
    afterEach(()=>TestBed.inject(HttpTestingController).verify());
    it('creates administrators through the protected endpoint with no role selector in public registration',async()=>{
        const pending=TestBed.inject(AdminManagement).createAdmin({email:'new@example.test',password:'test-password'});
        const request=TestBed.inject(HttpTestingController).expectOne('https://api.example.test/api/admin/accounts');expect(request.request.headers.get('Authorization')).toBe('Bearer test-token');expect(request.request.body.roles).toBeUndefined();request.flush({...auth.account,email:'new@example.test'});await pending;
    });
    it('sends optimistic draft version to the review endpoint',async()=>{
        const draft={id:'draft',version:4} as AdminDraft;const pending=TestBed.inject(AdminManagement).review(draft,false,'Needs work');const request=TestBed.inject(HttpTestingController).expectOne('https://api.example.test/api/admin/questions/draft/reject');expect(request.request.body).toEqual({version:4,note:'Needs work'});request.flush(draft);await pending;
    });
    it('loads private learner audio with Bearer and revokes the local URL',async()=>{
        const component=new PublishedAudioComponent(TestBed.inject(LearningManagement));component.path='/api/learning/media/11111111-1111-4111-8111-111111111111';
        spyOn(URL,'createObjectURL').and.returnValue('blob:test');const revoke=spyOn(URL,'revokeObjectURL');const pending=component.load();
        const request=TestBed.inject(HttpTestingController).expectOne('https://api.example.test'+component.path);expect(request.request.headers.get('Authorization')).toBe('Bearer test-token');expect(request.request.url).not.toContain('test-token');request.flush(new Blob(['audio']));await pending;component.ngOnDestroy();expect(revoke).toHaveBeenCalledWith('blob:test');
    });
});

describe('Admin editor asynchronous state',()=>{
    beforeEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    afterEach(() => localStorage.removeItem(LEARNER_SESSION_KEY));
    it('ignores stale word search results',fakeAsync(()=>{
        const api=jasmine.createSpyObj<AdminManagement>('api',['words']);let first!:(words:VocabularyWord[])=>void;let second!:(words:VocabularyWord[])=>void;
        api.words.and.returnValues(new Promise(resolve=>first=resolve),new Promise(resolve=>second=resolve));
        const component=new AdminQuestionEditorComponent(api,{} as ActivatedRoute,{} as Router);
        component.searchText='first';component.searchWords();tick(260);component.searchText='second';component.searchWords();tick(260);
        second([{...word,term:'second'}]);tick();first([{...word,term:'first'}]);tick();expect(component.words[0].term).toBe('second');component.ngOnDestroy();
    }));
    it('does not create a preview URL when the editor is destroyed during media loading',async()=>{
        const api=jasmine.createSpyObj<AdminManagement>('api',['preview','audio']);let resolve!:(blob:Blob)=>void;
        const component=new AdminQuestionEditorComponent(api,{} as ActivatedRoute,{} as Router);component.template=templates[0];component.state=newEditor(templates[0]);Object.assign(component.state,{knowledgeTitle:'Cat',text:'Cat',options:['Cat','Dog'],explanation:'Cat.',mediaId:'11111111-1111-4111-8111-111111111111'});
        api.preview.and.resolveTo({definition:buildQuestion(templates[0],component.state).definition,grade:null});api.audio.and.returnValue(new Promise(value=>resolve=value));
        const create=spyOn(URL,'createObjectURL');const pending=component.preview();await Promise.resolve();await Promise.resolve();component.ngOnDestroy();resolve(new Blob(['audio']));await pending;expect(create).not.toHaveBeenCalled();
    });
});
