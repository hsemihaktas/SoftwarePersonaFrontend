/**
 * @typedef {Object} JobCard
 * @property {string} id
 * @property {string} company          Şirket adı
 * @property {string} position         Pozisyon
 * @property {string} [link]           İlan linki
 * @property {number} [salary]         Maaş beklentisi
 * @property {'low'|'medium'|'high'} priority
 * @property {string[]} labels         Etiketler (Remote, Startup vb.)
 * @property {string} [interviewDate]  ISO tarih
 * @property {string} [notes]          Notlar
 * @property {{id:string,text:string,done:boolean}[]} [subtasks] Alt görevler
 * @property {string} columnId         Bulunduğu sütun
 * @property {string} createdAt        Oluşturulma tarihi
 * @property {string} columnEnteredAt  Sütuna giriş tarihi (kart yaşı için)
 */

/**
 * @typedef {Object} Column
 * @property {string} id
 * @property {string} title
 * @property {number|null} wipLimit    WIP limiti (null = sınırsız)
 * @property {"active"|"interview"|"offer"|"rejected"} [kind] İstatistiklerdeki süreç türü
 * @property {string[]} cardIds
 */

/**
 * @typedef {Object} BoardState
 * @property {Column[]} columns
 * @property {Object.<string, JobCard>} cards
 * @property {{id:string,text:string,at:string}[]} [activity] En son aktiviteler
 */
