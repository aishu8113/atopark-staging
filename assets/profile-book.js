(()=>{'use strict';
const groups=[
 ['01','基本プロフィール','まずは、あなたのこと。',[
  ['displayName','名前・ニックネーム',48],['birthday','誕生日',5],['hometown','出身地',60],['department','所属部署',80],['mbti','MBTI',4],['club','学生時代の部活動',80],['animal','自分を動物に例えると？',100]]],
 ['02','プライベート編','オフの日の、好きなこと。',[
  ['weekend','休日の過ごし方',160],['obsession','最近ハマっていること',160],['food','好きな食べ物・飲み物',160],['media','好きな漫画・アニメ・ゲーム',160],['karaoke','カラオケの十八番',160],['skill','実は持っている特技',160],['dream','小さい頃の夢',160],['challenge','今後挑戦してみたいこと',160]]],
 ['03','会社だからこそ面白い質問','仕事の合間に、話してみたいこと。',[
  ['newHire','入社当時の自分に一言',160],['workFun','仕事中の密かな楽しみ',160],['twoSides','会社での自分とプライベートでの自分の違い',160],['event','社内で開催してほしいイベント',160],['holiday','１週間の有給がもらえたら何をする？',160],['president','自分が社長になったら導入したい制度',160],['praise','実はこんなことで褒められると喜びます',160]]]
];
const mbti=['ISTJ','ISFJ','INFJ','INTJ','ISTP','ISFP','INFP','INTP','ESTP','ESFP','ENFP','ENTP','ESTJ','ESFJ','ENFJ','ENTJ'];
const choices=(n,pick)=>Array.from({length:n},(_,i)=>{const s=String(i+1).padStart(2,'0');return `<option value="${s}" ${s===pick?'selected':''}>${i+1}</option>`}).join('');
function fieldsHTML([key,label,max],a,e){
 const v=a[key]||'', n='pb_'+key;
 if(key==='birthday'){const [m,d]=v.split('-');return `<div class="book-field"><span>${label}</span><div class="book-birth"><label><select name="birthMonth" aria-label="誕生月"><option value="">未選択</option>${choices(12,m)}</select> 月</label><label><select name="birthDay" aria-label="誕生日の日"><option value="">未選択</option>${choices(31,d)}</select> 日</label></div><small>年は入力しません。</small></div>`}
 if(key==='mbti')return `<label class="book-field">${label}<select name="${n}"><option value="">未選択</option>${mbti.map(t=>`<option ${t===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
 return `<label class="book-field">${label}${max>=150?`<textarea name="${n}" rows="2" maxlength="${max}">${e(v)}</textarea>`:`<input name="${n}" maxlength="${max}" value="${e(v)}"${key==='displayName'?' placeholder="サイト名と違っていてもOK"':''}>`}</label>`;
}
function editor(book,e){
 const a=book.answers;
 return `<form class="book-editor" data-form="profile-book-save" data-version="${book.version}">
  <p class="book-note">答えたいところだけでOK。名前はあとparkの表示名とは別です。公開する場合は、住所や連絡先などを書かないようにしましょう。</p>
  <div class="book-photo-field"><img data-book-image alt="プロフィール帳の写真" hidden><div><label class="book-field">写真を選ぶ（1枚）<input type="file" name="bookPhoto" accept="image/*"></label>${book.photo?'<label class="book-check"><input type="checkbox" name="removePhoto"> 今の写真を外す</label>':''}<small>任意。写真は縮小し、元画像の位置情報などは保存しません。</small></div></div>
  ${groups.map(([no,title,sub,fields],i)=>`<details class="book-section" ${i===0?'open':''}><summary><span class="book-number">${no}</span><span><strong>${title}</strong><small>${sub}</small></span><span class="book-chevron" aria-hidden="true">⌄</span></summary><div class="book-fields">${fields.map(x=>fieldsHTML(x,a,e)).join('')}</div></details>`).join('')}
  <div class="book-save"><label class="book-check"><input type="checkbox" name="published" ${book.published?'checked':''}> 承認済みメンバーに公開する</label><small>チェックしなければ自分だけが見られます。</small><button class="btn green full" type="submit">プロフィール帳を保存する</button></div>
 </form>`;
}
function viewer(book,m,e,mine,edit){
 if(!book)return '<p class="book-note">公開されているプロフィール帳はありません。</p>';
 const a=book.answers, b=a.birthday?.split('-');
 return `<div class="book-view"><div class="book-cover">${book.photo?'<img data-book-image alt="プロフィール帳の写真" hidden>':''}<div class="book-cover-copy"><span class="book-kicker">あとparkのプロフィール帳</span><h3>${e(a.displayName||m.name)}</h3>${a.displayName&&a.displayName!==m.name?`<p>あとpark：${e(m.name)}</p>`:''}${mine?`<p>${book.published?'承認済みメンバーに公開中':'自分だけに表示'}</p>`:''}</div></div>
 ${groups.map(([no,title,sub,fields])=>{const chosen=fields.filter(([k])=>k!=='displayName'&&a[k]);return chosen.length?`<section class="book-read-section" aria-labelledby="book-heading-${no}"><div class="book-heading"><span class="book-number">${no}</span><div><h3 id="book-heading-${no}">${title}</h3><p>${sub}</p></div></div><dl class="book-answers">${chosen.map(([k,l])=>`<div><dt>${l}</dt><dd>${k==='birthday'&&b?`${Number(b[0])}月${Number(b[1])}日`:e(a[k])}</dd></div>`).join('')}</dl></section>`:''}).join('')}
 ${mine?edit:''}</div>`;
}
function payload(data,version){
 const answers={};
 for(const [,,,fields] of groups)for(const [k] of fields){const v=data.get('pb_'+k);if(typeof v==='string'&&v.trim())answers[k]=v.trim()}
 const m=data.get('birthMonth'),d=data.get('birthDay');
 if(Boolean(m)!==Boolean(d))throw Error('誕生日の月と日を両方選ぶか、両方とも未選択にしてください');
 if(m&&d)answers.birthday=m+'-'+d;
 return {answers,published:data.has('published'),version,photoAction:data.get('bookPhoto')?.size?'replace':data.has('removePhoto')?'remove':'keep'};
}
window.ParkBook=Object.freeze({editor,viewer,payload,groups});
})();
