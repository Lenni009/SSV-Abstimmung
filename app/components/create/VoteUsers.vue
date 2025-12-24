<script setup lang="ts">
import { computed, toRef } from 'vue';
import { useToast } from 'vue-toastification';
import { type UserObj } from '#shared/types/user';
import { updateEntitlementStatus } from '../../utils/api';
import { errorMessages } from '../../variables/toastMessages';
import { vAutoAnimate } from '@formkit/auto-animate';
import { autoAnimateOptions } from '../../variables/animate';
import { useVoteId } from '../../composables/useVoteId';
import BlockButton from '../shared/BlockButton.vue';
import AddButton from '../shared/AddButton.vue';
import FreezeJoinToggle from './FreezeJoinToggle.vue';
import Explanation from '../shared/Explanation.vue';
import ExplanationHeader from '../shared/ExplanationHeader.vue';
import UserName from '../shared/UserName.vue';

const toast = useToast();
const { voteId } = useVoteId();

const props = defineProps<{
  connectedUsers: UserObj[];
}>();

const emit = defineEmits(['block']);

const connectedUsersRef = toRef(() => props.connectedUsers);
const { cloned } = useCloned(connectedUsersRef);

const loadedUsers = computed(() => cloned.value.filter((item) => item.userName));
const entitledUsers = computed(() => loadedUsers.value.filter((item) => item.isEntitled));
const blockedUsers = computed(() => loadedUsers.value.filter((item) => !item.isEntitled));

const changeEntitlementStatus = (user: UserObj, newStatus?: boolean) =>
  (user.isEntitled = newStatus ?? !user.isEntitled);

// optimistic rendering for better UX
async function requestBlockStatusChange(user: UserObj) {
  const oldEntitlementStatus = user.isEntitled; // temporary tracking variable
  try {
    changeEntitlementStatus(user);
    const isEntitled = await updateEntitlementStatus(voteId.value, user.userPublicId, !oldEntitlementStatus); // variable to store the actual state on the server
    changeEntitlementStatus(user, Boolean(isEntitled));
    if (isEntitled !== !oldEntitlementStatus) {
      changeEntitlementStatus(user, Boolean(isEntitled)); // if in doubt, use server state
      toast.error(errorMessages.entitlementFailed); // if they don't agree, notify the user about the mismatch
    }
  } catch (e) {
    changeEntitlementStatus(user, oldEntitlementStatus); // if there's an error somewhere in between, revert to the old state
    console.error(e);
  }

  emit('block'); // refresh source list and notify other clients if necessary
}
</script>

<template>
  <article class="user-sections">
    <div class="section-header">
      <ExplanationHeader>
        <h3>Teilnehmende</h3>
        <Explanation title="Blockieren">
          <p>
            Wenn nicht stimmberechtigte Personen beitreten, können diese hier aus der Abstimmung entfernt werden. Die
            Blockierung gilt nur für diese Abstimmung, nicht für zukünftige.
          </p>
          <p>Blockierte Personen können immer noch zuschauen.</p>
          <p>
            Wenn der Beitritt per Schalter deaktiviert wird, werden alle neuen Verbindungen blockiert, inklusive denen
            von stimmberechtigten Personen wenn sie sich neu verbinden. Bestehende Verbindungen werden nicht
            beeinträchtigt. Personen können weiterhin manuell blockiert oder entblockt werden.
          </p>
        </Explanation>
      </ExplanationHeader>
      <FreezeJoinToggle />
    </div>
    <article>
      <h4>Aktiv ({{ entitledUsers.length }})</h4>
      <div
        v-auto-animate="autoAnimateOptions"
        class="user-list"
      >
        <div
          v-for="user in entitledUsers"
          :key="user.userPublicId"
          class="user-item"
        >
          <BlockButton
            title="Blockieren"
            @click="requestBlockStatusChange(user)"
          />
          <UserName
            :is-name-changed="user.isNameChanged ?? false"
            :user-name="user.userName ?? ''"
          />
        </div>
      </div>
    </article>

    <article>
      <h4>Blockiert ({{ blockedUsers.length }})</h4>
      <div
        v-auto-animate="autoAnimateOptions"
        class="user-list"
      >
        <div
          v-for="user in blockedUsers"
          :key="user.userPublicId"
          class="user-item"
        >
          <AddButton
            title="Entblocken"
            @click="requestBlockStatusChange(user)"
          />
          <UserName
            :is-name-changed="user.isNameChanged ?? false"
            :user-name="user.userName ?? ''"
          />
        </div>
      </div>
    </article>
  </article>
</template>

<style scoped>
.user-sections {
  flex: 1;

  .section-header {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    justify-content: space-between;
    margin-block-end: 1rem;

    & > * {
      margin-block-end: 0;
    }
  }

  .user-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    .user-item {
      display: flex;
      align-items: baseline;
      gap: 1rem;
    }
  }
}
</style>
